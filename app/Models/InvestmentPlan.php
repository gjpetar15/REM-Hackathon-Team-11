<?php

namespace App\Models;

use App\Enums\AuditAction;
use App\Enums\PlanStatus;
use App\Models\Concerns\Auditable;
use Database\Factories\InvestmentPlanFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * An investor's allocation preferences. No funds are transferred: it is a
 * plan that REM reviews (brief §03, MVP outcome).
 *
 * status, submitted_at and reviewed_* are not fillable: they only change
 * through App\Actions\SubmitInvestmentPlan and the admin review action.
 *
 * @property int $id
 * @property int $investor_id
 * @property string $total_capital_eur
 * @property PlanStatus $status
 * @property Carbon|null $submitted_at
 * @property Carbon|null $reviewed_at
 * @property int|null $reviewed_by
 * @property string|null $admin_note
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['total_capital_eur'])]
class InvestmentPlan extends Model
{
    /** @use HasFactory<InvestmentPlanFactory> */
    use Auditable, HasFactory;

    /**
     * @var array<string, mixed>
     */
    protected $attributes = [
        'status' => 'draft',
        'total_capital_eur' => 0,
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'total_capital_eur' => 'decimal:2',
            'status' => PlanStatus::class,
            'submitted_at' => 'datetime',
            'reviewed_at' => 'datetime',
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
     * @return HasMany<PlanAllocation, $this>
     */
    public function allocations(): HasMany
    {
        return $this->hasMany(PlanAllocation::class, 'plan_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function isOwnedBy(User $user): bool
    {
        return $this->investor_id === $user->id;
    }

    /**
     * Only status changes and admin reviews go to the audit log; an investor
     * editing their draft is not an admin action.
     *
     * @return list<AuditAction>
     */
    protected function auditEvents(): array
    {
        return [AuditAction::Updated];
    }

    /**
     * @return list<string>
     */
    protected function auditOnly(): array
    {
        return ['status', 'submitted_at', 'reviewed_at', 'reviewed_by', 'admin_note'];
    }
}
