<?php

namespace App\Models;

use Database\Factories\InvestmentPlanAllocationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'investment_plan_id', 'investment_category_id', 'allocation_percentage',
    'amount', 'historical_return', 'figure_type',
])]
class InvestmentPlanAllocation extends Model
{
    /** @use HasFactory<InvestmentPlanAllocationFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'allocation_percentage' => 'decimal:2',
            'amount' => 'decimal:2',
            'historical_return' => 'decimal:2',
        ];
    }

    /** @return BelongsTo<InvestmentPlan, $this> */
    public function plan(): BelongsTo
    {
        return $this->belongsTo(InvestmentPlan::class, 'investment_plan_id');
    }

    /** @return BelongsTo<InvestmentCategory, $this> */
    public function category(): BelongsTo
    {
        return $this->belongsTo(InvestmentCategory::class, 'investment_category_id');
    }
}
