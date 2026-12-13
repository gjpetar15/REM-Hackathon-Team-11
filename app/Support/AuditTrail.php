<?php

namespace App\Support;

use App\Enums\AuditAction;
use App\Enums\CategoryIcon;
use App\Models\Allocation;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\Payment;
use App\Models\Project;
use App\Models\ProjectUpdate;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Throwable;

/**
 * Turns raw audit entries (attribute => value as stored) into what an admin
 * can read: "Investor · Ana Dimitrova — Status: Waiting for REM → Confirmed".
 * Field names and enum values are translated, ids become names, amounts,
 * dates and percentages are typed for the page to format. Names are looked
 * up in a few batched queries for the whole page.
 *
 * @phpstan-type Value array{kind: string, value: string|int|float|bool}
 * @phpstan-type Change array{field: string, from: Value|null, to: Value|null}
 * @phpstan-type Entry array{id: int, actor: string, action: string, actionKind: string, subject: string, subjectName: string|null, createdAt: string|null, changes: list<Change>}
 */
class AuditTrail
{
    /**
     * Shown fields per audited type: [label, kind]. Kinds: text, money,
     * percent, number, bool, date, datetime, enum, user, project, category,
     * file, files. Anything not listed here (ids, slugs, timestamps, the
     * reminder bookkeeping) is left out.
     */
    private const FIELDS = [
        'user' => [
            'email' => ['Email', 'text'],
            'role' => ['Role', 'enum'],
            'account_status' => ['Account status', 'enum'],
            'status_note' => ['Note', 'text'],
            'invited_at' => ['Invitation sent', 'datetime'],
            'invited_by' => ['Invited by', 'user'],
        ],
        'payment' => [
            'investor_id' => ['Investor', 'user'],
            'amount_eur' => ['Amount', 'money'],
            'paid_on' => ['Paid on', 'date'],
            'reference' => ['Reference', 'text'],
            'note' => ['Internal note', 'text'],
            'created_by' => ['Recorded by', 'user'],
        ],
        'allocation' => [
            'investor_id' => ['Investor', 'user'],
            'project_id' => ['Project', 'project'],
            'amount_eur' => ['Amount', 'money'],
            'status' => ['Status', 'enum'],
            'decided_by' => ['Decided by', 'user'],
            'decline_reason' => ['Reason', 'text'],
        ],
        'project' => [
            'name' => ['Name', 'text'],
            'category_id' => ['Category', 'category'],
            'location' => ['Location', 'text'],
            'status' => ['Status', 'enum'],
            'stage' => ['Stage', 'enum'],
            'progress_pct' => ['Progress', 'percent'],
            'invested_amount_eur' => ['Invested amount', 'money'],
            'target_value_eur' => ['Target value', 'money'],
            'target_return_pct' => ['Target return', 'percent'],
            'realized_return_pct' => ['Realized return', 'percent'],
            'figure_type' => ['Figure type', 'enum'],
            'started_on' => ['Start date', 'date'],
            'completed_on' => ['Completion date', 'date'],
            'is_published' => ['Published', 'bool'],
            'summary_mk' => ['Summary (Macedonian)', 'text'],
            'summary_en' => ['Summary (English)', 'text'],
            'description_mk' => ['Description (Macedonian)', 'text'],
            'description_en' => ['Description (English)', 'text'],
            'cover_image_path' => ['Cover image', 'file'],
            'gallery_paths' => ['Gallery', 'files'],
        ],
        'category' => [
            'name_mk' => ['Name (Macedonian)', 'text'],
            'name_en' => ['Name (English)', 'text'],
            'historical_return_pct' => ['Historical return', 'percent'],
            'return_period_label' => ['Return period', 'text'],
            'return_figure_type' => ['Figure type', 'enum'],
            'sort_order' => ['Sort order', 'number'],
            'is_active' => ['Active', 'bool'],
            'icon' => ['Icon', 'enum'],
            'description_mk' => ['Description (Macedonian)', 'text'],
            'description_en' => ['Description (English)', 'text'],
        ],
        'project_update' => [
            'project_id' => ['Project', 'project'],
            'title_mk' => ['Title (Macedonian)', 'text'],
            'title_en' => ['Title (English)', 'text'],
            'kind' => ['Update type', 'enum'],
            'published_at' => ['Publish date', 'datetime'],
            'body_mk' => ['Text (Macedonian)', 'text'],
            'body_en' => ['Text (English)', 'text'],
            'created_by' => ['Created by', 'user'],
        ],
    ];

    /** English source text of each enum value, per field. */
    private const ENUMS = [
        'role' => ['investor' => 'Investor', 'admin' => 'Administrator'],
        'account_status' => ['pending' => 'Invited', 'approved' => 'Active', 'rejected' => 'Rejected', 'deactivated' => 'Deactivated'],
        'allocation.status' => ['pending' => 'Waiting for REM', 'confirmed' => 'Confirmed', 'declined' => 'Declined', 'withdrawn' => 'Withdrawn'],
        'project.status' => ['active' => 'Active', 'completed' => 'Completed'],
        'stage' => [
            'identification' => 'Identification',
            'acquisition' => 'Acquisition / rental',
            'renovation_furnishing' => 'Renovation & furnishing',
            'management_rental' => 'Management & rental',
            'income_return' => 'Income & return',
        ],
        'figure_type' => ['actual' => 'Actual', 'historical' => 'Historical', 'target' => 'Target', 'simulated' => 'Estimated'],
        'return_figure_type' => ['actual' => 'Actual', 'historical' => 'Historical', 'target' => 'Target', 'simulated' => 'Estimated'],
        'kind' => ['progress' => 'Progress', 'milestone' => 'Milestone', 'sold' => 'Sold', 'news' => 'News'],
    ];

    /** Subject label per audited type. */
    private const SUBJECTS = [
        'user' => 'Investor',
        'payment' => 'Payment',
        'allocation' => 'Allocation',
        'project' => 'Project',
        'category' => 'Category',
        'project_update' => 'News',
    ];

    /** @var array<int, string> */
    private array $users = [];

    /** @var array<int, string> */
    private array $projects = [];

    /** @var array<int, string> */
    private array $categories = [];

    /** @var array<string, array<int, string>> subject names per type and id */
    private array $subjects = [];

    /**
     * @param  Collection<int, AuditLog>  $entries
     * @return Collection<int, Entry>
     */
    public function present(Collection $entries): Collection
    {
        $this->loadNames($entries);

        return $entries->map(fn (AuditLog $entry): array => [
            'id' => $entry->id,
            'actor' => $entry->actor_id === null ? $this->t('System') : ($this->users[$entry->actor_id] ?? $this->t('Deleted user')),
            'action' => $this->actionLabel($entry),
            'actionKind' => $entry->action->value,
            'subject' => $this->t(self::SUBJECTS[$entry->auditable_type] ?? Str::headline($entry->auditable_type)),
            'subjectName' => $this->subjectName($entry),
            'createdAt' => $entry->created_at?->toIso8601String(),
            'changes' => $this->changes($entry),
        ]);
    }

    /** "Confirmed", "Invitation sent"… where a plain "Updated" says too little. */
    private function actionLabel(AuditLog $entry): string
    {
        $new = $entry->new_values ?? [];

        if ($entry->action === AuditAction::Updated) {
            if ($entry->auditable_type === 'allocation' && is_string($new['status'] ?? null)) {
                $label = self::ENUMS['allocation.status'][$new['status']] ?? null;

                if ($label !== null && $new['status'] !== 'pending') {
                    return $this->t($label);
                }
            }

            if ($entry->auditable_type === 'user' && array_key_exists('invited_at', $new)) {
                return $this->t('Invitation sent');
            }
        }

        return $this->t(ucfirst($entry->action->value));
    }

    /**
     * @return list<Change>
     */
    private function changes(AuditLog $entry): array
    {
        $old = $entry->old_values ?? [];
        $new = $entry->new_values ?? [];
        $fields = self::FIELDS[$entry->auditable_type] ?? null;
        $keys = $fields === null
            ? array_values(array_filter(
                array_unique([...array_keys($old), ...array_keys($new)]),
                fn (string $key): bool => ! in_array($key, ['id', 'slug', 'created_at', 'updated_at'], true) && ! str_ends_with($key, '_id'),
            ))
            : array_keys($fields);
        $changes = [];

        foreach ($keys as $key) {
            if (! array_key_exists($key, $old) && ! array_key_exists($key, $new)) {
                continue;
            }

            [$label, $kind] = $fields[$key] ?? [Str::headline($key), 'text'];
            $from = $this->value($entry->auditable_type, $key, $kind, $old[$key] ?? null);
            $to = $this->value($entry->auditable_type, $key, $kind, $new[$key] ?? null);

            // A new record lists what it was created with; empty fields say nothing.
            if ($from === null && $to === null) {
                continue;
            }

            $changes[] = ['field' => $this->t($label), 'from' => $from, 'to' => $to];
        }

        return $changes;
    }

    /**
     * @return Value|null
     */
    private function value(string $type, string $key, string $kind, mixed $raw): ?array
    {
        if ($raw === null || $raw === '' || $raw === []) {
            return null;
        }

        return match ($kind) {
            'money' => ['kind' => 'money', 'value' => (float) $raw],
            'percent' => ['kind' => 'percent', 'value' => (float) $raw],
            'number' => ['kind' => 'text', 'value' => (string) (is_scalar($raw) ? $raw : '')],
            'bool' => ['kind' => 'bool', 'value' => filter_var($raw, FILTER_VALIDATE_BOOLEAN)],
            'date' => $this->dateValue($raw, 'date'),
            'datetime' => $this->dateValue($raw, 'datetime'),
            'enum' => ['kind' => 'text', 'value' => $this->t(self::ENUMS[$type.'.'.$key][(string) $raw] ?? self::ENUMS[$key][(string) $raw] ?? ($key === 'icon' ? CategoryIcon::tryFrom((string) $raw)?->label() : null) ?? Str::headline((string) $raw))],
            'user' => ['kind' => 'text', 'value' => $this->users[(int) $raw] ?? '#'.$raw],
            'project' => ['kind' => 'text', 'value' => $this->projects[(int) $raw] ?? '#'.$raw],
            'category' => ['kind' => 'text', 'value' => $this->categories[(int) $raw] ?? '#'.$raw],
            'file' => ['kind' => 'text', 'value' => basename((string) $raw)],
            'files' => ['kind' => 'text', 'value' => $this->t(':count images', ['count' => count($this->list($raw))])],
            default => ['kind' => 'text', 'value' => Str::limit(is_scalar($raw) ? (string) $raw : (string) json_encode($raw), 160)],
        };
    }

    /**
     * @return Value
     */
    private function dateValue(mixed $raw, string $kind): array
    {
        try {
            $date = Carbon::parse(is_scalar($raw) ? (string) $raw : '');
        } catch (Throwable) {
            return ['kind' => 'text', 'value' => is_scalar($raw) ? (string) $raw : ''];
        }

        return ['kind' => $kind, 'value' => $kind === 'date' ? $date->toDateString() : $date->toIso8601String()];
    }

    /**
     * @return list<mixed>
     */
    private function list(mixed $raw): array
    {
        $value = is_string($raw) ? json_decode($raw, true) : $raw;

        return is_array($value) ? array_values($value) : [];
    }

    /**
     * Translated text; __() can return an array for a key that names a whole
     * translation group, which none of ours do.
     *
     * @param  array<string, int|string>  $replace
     */
    private function t(string $key, array $replace = []): string
    {
        $text = __($key, $replace);

        return is_string($text) ? $text : $key;
    }

    private function subjectName(AuditLog $entry): ?string
    {
        $name = $this->subjects[$entry->auditable_type][$entry->auditable_id] ?? null;

        if ($name !== null) {
            return $name;
        }

        // Deleted since: what the entry itself remembers.
        $values = [...($entry->old_values ?? []), ...($entry->new_values ?? [])];

        foreach (['name', 'title_mk', 'name_mk', 'email'] as $key) {
            if (is_string($values[$key] ?? null) && $values[$key] !== '') {
                return $values[$key];
            }
        }

        return null;
    }

    /**
     * Batch the lookups: the page's subjects first (they bring investor and
     * project ids of their own), then every user, project and category name.
     *
     * @param  Collection<int, AuditLog>  $entries
     */
    private function loadNames(Collection $entries): void
    {
        $ids = fn (string $type): array => $entries->where('auditable_type', $type)->pluck('auditable_id')->unique()->values()->all();
        $userIds = $entries->pluck('actor_id')->filter()->all();
        $projectIds = [];
        $categoryIds = [];

        foreach ($entries as $entry) {
            $fields = self::FIELDS[$entry->auditable_type] ?? [];

            foreach ([...($entry->old_values ?? []), ...($entry->new_values ?? [])] as $key => $value) {
                if (! is_numeric($value)) {
                    continue;
                }

                match ($fields[$key][1] ?? null) {
                    'user' => $userIds[] = (int) $value,
                    'project' => $projectIds[] = (int) $value,
                    'category' => $categoryIds[] = (int) $value,
                    default => null,
                };
            }
        }

        $userIds = [...$userIds, ...$ids('user')];
        $projectIds = [...$projectIds, ...$ids('project')];
        $categoryIds = [...$categoryIds, ...$ids('category')];

        $allocations = $ids('allocation') === [] ? collect() : Allocation::query()->whereKey($ids('allocation'))->get(['id', 'investor_id', 'project_id']);
        $payments = $ids('payment') === [] ? collect() : Payment::query()->whereKey($ids('payment'))->get(['id', 'investor_id']);
        $updates = $ids('project_update') === [] ? collect() : ProjectUpdate::query()->whereKey($ids('project_update'))->get(['id', 'project_id', 'title_mk', 'title_en']);

        $userIds = [...$userIds, ...$allocations->pluck('investor_id'), ...$payments->pluck('investor_id')];
        $projectIds = [...$projectIds, ...$allocations->pluck('project_id')];

        $this->users = $this->names(User::class, $userIds, fn (User $user): string => $user->name);
        $this->projects = $this->names(Project::class, $projectIds, fn (Project $project): string => $project->name);
        $this->categories = $this->names(Category::class, $categoryIds, fn (Category $category): string => (string) $category->localized('name'));

        $this->subjects = [
            'user' => array_intersect_key($this->users, array_flip($ids('user'))),
            'project' => array_intersect_key($this->projects, array_flip($ids('project'))),
            'category' => array_intersect_key($this->categories, array_flip($ids('category'))),
            'allocation' => $allocations->mapWithKeys(fn (Allocation $allocation): array => [
                $allocation->id => ($this->projects[$allocation->project_id] ?? '#'.$allocation->project_id).' · '.($this->users[$allocation->investor_id] ?? '#'.$allocation->investor_id),
            ])->all(),
            'payment' => $payments->mapWithKeys(fn (Payment $payment): array => [
                $payment->id => $this->users[$payment->investor_id] ?? '#'.$payment->investor_id,
            ])->all(),
            'project_update' => $updates->mapWithKeys(fn (ProjectUpdate $update): array => [
                $update->id => (string) $update->localized('title'),
            ])->all(),
        ];
    }

    /**
     * @template TModel of \Illuminate\Database\Eloquent\Model
     *
     * @param  class-string<TModel>  $model
     * @param  iterable<int, mixed>  $ids
     * @param  callable(TModel): string  $name
     * @return array<int, string>
     */
    private function names(string $model, iterable $ids, callable $name): array
    {
        $ids = collect($ids)->filter(fn (mixed $id): bool => is_numeric($id))->map(fn (mixed $id): int => (int) $id)->unique()->values()->all();

        if ($ids === []) {
            return [];
        }

        return $model::query()->whereKey($ids)->get()->mapWithKeys(fn ($record): array => [(int) $record->getKey() => $name($record)])->all();
    }
}
