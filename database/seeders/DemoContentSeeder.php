<?php

namespace Database\Seeders;

use App\Enums\AccountStatus;
use App\Enums\AllocationStatus;
use App\Enums\Role;
use App\Enums\UpdateKind;
use App\Models\Allocation;
use App\Models\Category;
use App\Models\Payment;
use App\Models\Project;
use App\Models\User;
use App\Notifications\AllocationConfirmed;
use App\Notifications\AllocationDeclined;
use App\Notifications\PaymentRecorded;
use App\Notifications\UnallocatedFundsReminder;
use Carbon\CarbonInterface;
use Illuminate\Database\Seeder;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

class DemoContentSeeder extends Seeder
{
    private const FIGURE_TYPE = 'simulated';

    private const CATEGORIES = [
        ['slug' => 'rental-resale', 'name_mk' => 'Купување имоти за издавање и продажба', 'name_en' => 'Property acquisition for rental & resale', 'historical_return' => 18.4],
        ['slug' => 'renovation', 'name_mk' => 'Купување за реновирање', 'name_en' => 'Property acquisition for renovation', 'historical_return' => 28.6],
        ['slug' => 'equities', 'name_mk' => 'Акции', 'name_en' => 'Equities', 'historical_return' => 11.2],
        ['slug' => 'businesses', 'name_mk' => 'Бизниси', 'name_en' => 'Businesses', 'historical_return' => 22.1],
        ['slug' => 'construction', 'name_mk' => 'Градење', 'name_en' => 'Construction', 'historical_return' => 31.5],
        ['slug' => 'furnishing-rental', 'name_mk' => 'Опремување станови и издавање', 'name_en' => 'Apartment furnishing & rental', 'historical_return' => 24.8],
    ];

    private const PROJECTS = [
        ['slug' => 'diamond-residence-18', 'name' => 'Diamond Residence 18', 'category' => 'renovation', 'location' => 'Центар, Скопје', 'status' => 'active', 'invested_amount' => 185000, 'target_value' => 245000, 'target_return' => 32.4, 'progress' => 72, 'stage' => 'renovation_furnishing', 'image' => 'renovation.jpg'],
        ['slug' => 'grand-river-apartments', 'name' => 'Grand River Apartments', 'category' => 'rental-resale', 'location' => 'Карпош, Скопје', 'status' => 'active', 'invested_amount' => 240000, 'target_value' => 286000, 'target_return' => 19.2, 'progress' => 85, 'stage' => 'management_rental', 'image' => 'rental-resale.jpg'],
        ['slug' => 'sky-city-suites', 'name' => 'Sky City Suites', 'category' => 'furnishing-rental', 'location' => 'Аеродром, Скопје', 'status' => 'active', 'invested_amount' => 75000, 'target_value' => 94000, 'target_return' => 25.3, 'progress' => 58, 'stage' => 'renovation_furnishing', 'image' => 'furnishing.jpg'],
        ['slug' => 'urban-living-development', 'name' => 'Urban Living Development', 'category' => 'construction', 'location' => 'Кисела Вода, Скопје', 'status' => 'active', 'invested_amount' => 420000, 'target_value' => 570000, 'target_return' => 35.7, 'progress' => 36, 'stage' => null, 'image' => 'construction.jpg'],
        ['slug' => 'balkan-growth-portfolio', 'name' => 'Balkan Growth Portfolio', 'category' => 'equities', 'location' => 'Regional market', 'status' => 'active', 'invested_amount' => 120000, 'target_value' => 135000, 'target_return' => 12.5, 'progress' => 64, 'stage' => null, 'image' => 'equities.jpg'],
        ['slug' => 'hospitality-growth', 'name' => 'Hospitality Growth', 'category' => 'businesses', 'location' => 'Скопје', 'status' => 'active', 'invested_amount' => 160000, 'target_value' => 205000, 'target_return' => 28.1, 'progress' => 45, 'stage' => null, 'image' => 'businesses.jpg'],
        ['slug' => 'central-flip-01', 'name' => 'Central Flip 01', 'category' => 'renovation', 'location' => 'Центар, Скопје', 'status' => 'completed', 'outcome' => 'sold', 'invested_amount' => 150000, 'target_value' => 194100, 'target_return' => 29.4, 'realized_return' => 29.4, 'stage' => 'income_return', 'image' => 'renovation.jpg'],
        ['slug' => 'old-bazaar-residence', 'name' => 'Old Bazaar Residence', 'category' => 'rental-resale', 'location' => 'Чаршија, Скопје', 'status' => 'completed', 'outcome' => 'income_return', 'invested_amount' => 86000, 'target_value' => 103200, 'target_return' => 20, 'realized_return' => 20, 'stage' => 'income_return', 'image' => 'rental-resale.jpg'],
        ['slug' => 'vardar-heights', 'name' => 'Vardar Heights', 'category' => 'rental-resale', 'location' => 'Капиштец, Скопје', 'status' => 'completed', 'outcome' => 'income_return', 'invested_amount' => 210000, 'target_value' => 275100, 'target_return' => 31, 'realized_return' => 31, 'stage' => 'income_return', 'image' => 'rental-resale.jpg'],
        ['slug' => 'lakeview-apartment-07', 'name' => 'Lakeview Apartment 07', 'category' => 'furnishing-rental', 'location' => 'Охрид', 'status' => 'completed', 'outcome' => 'income_return', 'invested_amount' => 65000, 'target_value' => 80600, 'target_return' => 24, 'realized_return' => 24, 'stage' => 'income_return', 'image' => 'furnishing.jpg'],
        ['slug' => 'city-center-revival', 'name' => 'City Center Revival', 'category' => 'renovation', 'location' => 'Центар, Скопје', 'status' => 'completed', 'outcome' => 'sold', 'invested_amount' => 98000, 'target_value' => 126420, 'target_return' => 29, 'realized_return' => 29, 'stage' => 'income_return', 'image' => 'renovation.jpg'],
        ['slug' => 'balkan-value-portfolio', 'name' => 'Balkan Value Portfolio', 'category' => 'equities', 'location' => 'Regional market', 'status' => 'completed', 'outcome' => 'realized', 'invested_amount' => 100000, 'target_value' => 122000, 'target_return' => 22, 'realized_return' => 22, 'stage' => null, 'image' => 'equities.jpg'],
        ['slug' => 'skopje-hospitality-portfolio', 'name' => 'Skopje Hospitality Portfolio', 'category' => 'businesses', 'location' => 'Скопје', 'status' => 'completed', 'outcome' => 'realized', 'invested_amount' => 110000, 'target_value' => 130900, 'target_return' => 19, 'realized_return' => 19, 'stage' => null, 'image' => 'businesses.jpg'],
    ];

    public function run(): void
    {
        $imageDisk = config('filesystems.default') === 's3' ? 's3' : 'public';
        $imagePaths = $this->uploadProjectImages($imageDisk);

        DB::transaction(function () use ($imagePaths): void {
            $categories = [];

            foreach (self::CATEGORIES as $index => $category) {
                $categories[$category['slug']] = Category::updateOrCreate(
                    ['slug' => $category['slug']],
                    [
                        'name_mk' => $category['name_mk'],
                        'name_en' => $category['name_en'],
                        'historical_return_pct' => $category['historical_return'],
                        'return_figure_type' => self::FIGURE_TYPE,
                        'sort_order' => $index + 1,
                    ],
                );
            }

            $projects = [];

            foreach (self::PROJECTS as $project) {
                $slug = $project['slug'];
                $category = $project['category'];
                $image = $project['image'];
                unset($project['category'], $project['image']);

                $projects[$slug] = Project::updateOrCreate(
                    ['slug' => $slug],
                    [
                        'name' => $project['name'],
                        'category_id' => $categories[$category]->id,
                        'location' => $project['location'],
                        'summary_mk' => $project['name'],
                        'summary_en' => $project['name'],
                        'status' => $project['status'],
                        'invested_amount_eur' => $project['invested_amount'],
                        'target_value_eur' => $project['target_value'],
                        'target_return_pct' => $project['target_return'],
                        'realized_return_pct' => $project['realized_return'] ?? null,
                        'progress_pct' => $project['progress'] ?? 100,
                        'stage' => $project['stage'],
                        'cover_image_path' => $imagePaths[$image],
                        'figure_type' => self::FIGURE_TYPE,
                        'started_on' => now()->subMonths(6),
                        'completed_on' => $project['status'] === 'completed' ? now()->subMonth() : null,
                        'is_published' => true,
                    ],
                );
            }

            $users = $this->seedUsers();
            $this->seedMoney($users, $projects);
            $this->seedProjectUpdates($projects);
        });
    }

    /**
     * @return array<string, string>
     */
    private function uploadProjectImages(string $disk): array
    {
        if ($disk === 's3' && config('filesystems.disks.s3.bucket') !== 'project-images') {
            throw new RuntimeException('The S3 disk must target the project-images bucket for demo photos.');
        }

        $assets = [
            'rental-resale.jpg',
            'renovation.jpg',
            'furnishing.jpg',
            'construction.jpg',
            'equities.jpg',
            'businesses.jpg',
        ];
        $paths = [];

        foreach ($assets as $asset) {
            $source = database_path('seeders/assets/'.$asset);

            if (! File::isFile($source)) {
                throw new RuntimeException("Demo project image is missing: {$source}");
            }

            $path = 'demo-project-images/'.$asset;
            $uploaded = Storage::disk($disk)->put($path, File::get($source), 'public');

            if (! $uploaded) {
                throw new RuntimeException("Unable to upload demo project image: {$path}");
            }

            $paths[$asset] = $path;
        }

        return $paths;
    }

    /**
     * Demo accounts (task 18 states): every approved investor signs in with
     * the demo password; invited accounts have no usable password until they
     * accept their invitation.
     *
     * @return array<string, User>
     */
    private function seedUsers(): array
    {
        $password = 'Demo-Only-2026!';
        $users = [
            'admin@rem-invest.test' => [
                'name' => 'REM Demo Admin',
                'role' => Role::Admin,
                'account_status' => AccountStatus::Approved,
            ],
            // Paid in, nothing allocated yet: the reminder banner and guide.
            'investor.empty@rem-invest.test' => [
                'name' => 'Elena Petrova',
                'role' => Role::Investor,
                'account_status' => AccountStatus::Approved,
            ],
            // Part of the money waiting for REM, part still unallocated.
            'investor.draft@rem-invest.test' => [
                'name' => 'Marko Stojanov',
                'role' => Role::Investor,
                'account_status' => AccountStatus::Approved,
            ],
            // Confirmed (locked), pending and declined allocations, two payments.
            'investor.submitted@rem-invest.test' => [
                'name' => 'Ana Dimitrova',
                'role' => Role::Investor,
                'account_status' => AccountStatus::Approved,
            ],
            // Invited by REM, invitation not accepted yet.
            'investor.pending.one@rem-invest.test' => [
                'name' => 'Demo Invited One',
                'role' => Role::Investor,
                'account_status' => AccountStatus::Pending,
            ],
            'investor.pending.two@rem-invest.test' => [
                'name' => 'Demo Invited Two',
                'role' => Role::Investor,
                'account_status' => AccountStatus::Pending,
            ],
            'investor.rejected@rem-invest.test' => [
                'name' => 'Demo Deactivated Investor',
                'role' => Role::Investor,
                'account_status' => AccountStatus::Deactivated,
                'status_note' => 'Deactivated for the demo.',
            ],
        ];
        $result = [];

        foreach ($users as $email => $attributes) {
            $invited = $attributes['account_status'] === AccountStatus::Pending;
            $user = User::query()->firstOrNew(['email' => $email]);
            $user->forceFill([
                ...$attributes,
                'email_verified_at' => $invited ? null : now(),
                'status_changed_at' => now(),
                'status_changed_by' => null,
                'status_note' => $attributes['status_note'] ?? null,
                'privacy_accepted_at' => $invited ? null : now(),
                'password' => $invited ? Str::password(64) : $password,
                'invited_at' => $attributes['role'] === Role::Investor ? now()->subDays($invited ? 1 : 30) : null,
                'email_reminders' => true,
                'public_alias' => $user->public_alias ?? User::generatePublicAlias(),
            ]);
            $user->saveQuietly();
            $result[$email] = $user;
        }

        return $result;
    }

    /**
     * Payments and allocations (task 18). Rebuilt on every run, so the demo
     * always starts from the same balances. The figures match Figma 18.4.
     *
     * @param  array<string, User>  $users
     * @param  array<string, Project>  $projects
     */
    private function seedMoney(array $users, array $projects): void
    {
        $admin = $users['admin@rem-invest.test'];
        $investors = array_filter($users, fn (User $user): bool => $user->role === Role::Investor);

        foreach ($investors as $investor) {
            $investor->allocations()->delete();
            $investor->payments()->delete();
            $investor->notifications()->delete();
            $investor->forceFill(['unallocated_since' => null, 'reminders_sent' => 0, 'last_reminded_at' => null])->saveQuietly();
        }

        $elena = $users['investor.empty@rem-invest.test'];
        $this->payment($elena, $admin, 150000, 20, 'REM-2026-104');
        $elena->forceFill(['unallocated_since' => now()->subDays(4)])->saveQuietly();

        $marko = $users['investor.draft@rem-invest.test'];
        $this->payment($marko, $admin, 100000, 14, 'REM-2026-112');
        $this->allocation($marko, $projects['grand-river-apartments'], 40000, AllocationStatus::Pending, 1);
        $this->allocation($marko, $projects['diamond-residence-18'], 30000, AllocationStatus::Pending, 1);
        $marko->forceFill(['unallocated_since' => now()->subDay()])->saveQuietly();

        $ana = $users['investor.submitted@rem-invest.test'];
        $first = $this->payment($ana, $admin, 150000, 31, 'REM-2026-071');
        $second = $this->payment($ana, $admin, 50000, 8, 'REM-2026-118');
        $urban = $this->allocation($ana, $projects['urban-living-development'], 80000, AllocationStatus::Confirmed, 3, $admin);
        $river = $this->allocation($ana, $projects['grand-river-apartments'], 40000, AllocationStatus::Confirmed, 3, $admin);
        $this->allocation($ana, $projects['diamond-residence-18'], 30000, AllocationStatus::Pending, 1);
        $sky = $this->allocation($ana, $projects['sky-city-suites'], 20000, AllocationStatus::Declined, 2, $admin, 'Проектот е целосно финансиран.');
        $ana->forceFill(['unallocated_since' => now()->subDays(2)])->saveQuietly();

        // A few in-app notifications for the bell (database channel only: nothing is emailed).
        $this->notifyAt($ana, new PaymentRecorded($first), now()->subDays(31));
        $this->notifyAt($ana, new PaymentRecorded($second), now()->subDays(8));
        $this->notifyAt($ana, new AllocationConfirmed($urban), now()->subDays(3));
        $this->notifyAt($ana, new AllocationConfirmed($river), now()->subDays(3)->addMinutes(5));
        $this->notifyAt($ana, new AllocationDeclined($sky), now()->subDays(2));
        $ana->notifications()->update(['read_at' => now()]);
        $this->notifyAt($ana, new UnallocatedFundsReminder(5000000), now()->subHours(2));

        $this->notifyAt($elena, new UnallocatedFundsReminder(15000000), now()->subDay());

        $this->payment($users['investor.pending.one@rem-invest.test'], $admin, 75000, 1, 'REM-2026-121');
        $this->payment($users['investor.pending.two@rem-invest.test'], $admin, 120000, 1, 'REM-2026-122');
    }

    /**
     * Store an in-app notification as if it had been sent at $at, so the
     * bell shows a realistic, ordered history.
     */
    private function notifyAt(User $user, Notification $notification, CarbonInterface $at): void
    {
        Carbon::setTestNow($at);

        try {
            $user->notifyNow($notification, ['database']);
        } finally {
            Carbon::setTestNow();
        }
    }

    private function payment(User $investor, User $admin, int $amount, int $daysAgo, string $reference): Payment
    {
        $payment = new Payment([
            'amount_eur' => $amount,
            'paid_on' => now()->subDays($daysAgo)->toDateString(),
            'reference' => $reference,
        ]);
        $payment->forceFill(['investor_id' => $investor->id, 'created_by' => $admin->id])->saveQuietly();

        return $payment;
    }

    private function allocation(
        User $investor,
        Project $project,
        int $amount,
        AllocationStatus $status,
        int $daysAgo,
        ?User $decidedBy = null,
        ?string $reason = null,
    ): Allocation {
        $allocation = new Allocation;
        $allocation->forceFill([
            'investor_id' => $investor->id,
            'project_id' => $project->id,
            'amount_eur' => $amount,
            'status' => $status,
            'submitted_at' => now()->subDays($daysAgo + 1),
            'decided_at' => $status === AllocationStatus::Pending ? null : now()->subDays($daysAgo),
            'decided_by' => $decidedBy?->id,
            'decline_reason' => $reason,
        ])->saveQuietly();

        return $allocation->setRelation('project', $project);
    }

    /**
     * @param  array<string, Project>  $projects
     */
    private function seedProjectUpdates(array $projects): void
    {
        $updates = [
            ['project' => 'central-flip-01', 'message' => 'Central Flip 01 — sold, realized return +29.4%.', 'kind' => UpdateKind::Sold, 'days_ago' => 1],
            ['project' => 'diamond-residence-18', 'message' => 'Diamond Residence 18 — renovation reached 72%.', 'kind' => UpdateKind::Progress, 'days_ago' => 1],
            ['project' => 'grand-river-apartments', 'message' => 'Grand River Apartments — occupancy reached 85%.', 'kind' => UpdateKind::Progress, 'days_ago' => 2],
            ['project' => 'sky-city-suites', 'message' => 'Sky City Suites — furnishing and fit-out reached 58%.', 'kind' => UpdateKind::Progress, 'days_ago' => 3],
            ['project' => 'urban-living-development', 'message' => 'Urban Living Development — construction reached 36%.', 'kind' => UpdateKind::Progress, 'days_ago' => 4],
            ['project' => 'balkan-growth-portfolio', 'message' => 'Balkan Growth Portfolio — quarterly review completed at +12.5%.', 'kind' => UpdateKind::News, 'days_ago' => 5],
            ['project' => 'hospitality-growth', 'message' => 'Hospitality Growth — operating milestones reached 45%.', 'kind' => UpdateKind::Progress, 'days_ago' => 6],
            ['project' => 'old-bazaar-residence', 'message' => 'Old Bazaar Residence — income-return stage completed.', 'kind' => UpdateKind::Milestone, 'days_ago' => 7],
        ];

        foreach ($updates as $update) {
            $projects[$update['project']]->updates()->updateOrCreate(
                ['title_en' => $update['message']],
                [
                    'title_mk' => $update['message'],
                    'kind' => $update['kind'],
                    'published_at' => now()->subDays($update['days_ago']),
                ],
            );
        }
    }
}
