<?php

namespace App\Models;

use Database\Factories\PlanAllocationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * The share of a plan's capital assigned to one category. The EUR amount is
 * derived (capital × percent / 100) and never stored.
 *
 * @property int $id
 * @property int $plan_id
 * @property int $category_id
 * @property string $percent
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['category_id', 'percent'])]
class PlanAllocation extends Model
{
    /** @use HasFactory<PlanAllocationFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'percent' => 'decimal:2',
        ];
    }

    /**
     * @return BelongsTo<InvestmentPlan, $this>
     */
    public function plan(): BelongsTo
    {
        return $this->belongsTo(InvestmentPlan::class, 'plan_id');
    }

    /**
     * @return BelongsTo<Category, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }
}
