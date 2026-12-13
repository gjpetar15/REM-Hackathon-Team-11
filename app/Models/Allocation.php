<?php

namespace App\Models;

use App\Enums\AllocationStatus;
use App\Models\Concerns\Auditable;
use Database\Factories\AllocationFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * An investor's money put on one project (task 18).
 *
 * Nothing is fillable: allocations only change through the actions in
 * App\Actions\Allocations, which check the balance and the status rules.
 *
 * @property int $id
 * @property int $investor_id
 * @property int $project_id
 * @property string $amount_eur
 * @property AllocationStatus $status
 * @property Carbon|null $submitted_at
 * @property Carbon|null $decided_at
 * @property int|null $decided_by
 * @property string|null $decline_reason
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Allocation extends Model
{
    /** @use HasFactory<AllocationFactory> */
    use Auditable, HasFactory;

    /**
     * @var array<string, mixed>
     */
    protected $attributes = [
        'status' => 'pending',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'amount_eur' => 'decimal:2',
            'status' => AllocationStatus::class,
            'submitted_at' => 'datetime',
            'decided_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function investor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'investor_id');
    }

    /**
     * @return BelongsTo<Project, $this>
     */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    /**
     * The admin who confirmed or declined it (or the investor who withdrew it).
     *
     * @return BelongsTo<User, $this>
     */
    public function decider(): BelongsTo
    {
        return $this->belongsTo(User::class, 'decided_by');
    }

    /**
     * Pending and confirmed allocations: the money they hold is not free.
     *
     * @param  Builder<Allocation>  $query
     */
    public function scopeCommitted(Builder $query): void
    {
        $query->whereIn('status', AllocationStatus::committed());
    }

    public function isOwnedBy(User $user): bool
    {
        return $this->investor_id === $user->id;
    }

    public function isPending(): bool
    {
        return $this->status === AllocationStatus::Pending;
    }

    /**
     * @return list<string>
     */
    protected function auditOnly(): array
    {
        return ['investor_id', 'project_id', 'amount_eur', 'status', 'decided_by', 'decline_reason'];
    }
}
