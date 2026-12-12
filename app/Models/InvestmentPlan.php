<?php

namespace App\Models;

use Database\Factories\InvestmentPlanFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['user_id', 'status', 'amount', 'weighted_return', 'submitted_at', 'figure_type'])]
class InvestmentPlan extends Model
{
    /** @use HasFactory<InvestmentPlanFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'weighted_return' => 'decimal:2',
            'submitted_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return HasMany<InvestmentPlanAllocation, $this> */
    public function allocations(): HasMany
    {
        return $this->hasMany(InvestmentPlanAllocation::class);
    }
}
