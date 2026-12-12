<?php

namespace Database\Factories;

use App\Models\InvestmentCategory;
use App\Models\InvestmentPlan;
use App\Models\InvestmentPlanAllocation;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<InvestmentPlanAllocation>
 */
class InvestmentPlanAllocationFactory extends Factory
{
    public function definition(): array
    {
        return [
            'investment_plan_id' => InvestmentPlan::factory(),
            'investment_category_id' => InvestmentCategory::factory(),
            'allocation_percentage' => 100,
            'amount' => 10000,
            'historical_return' => 18.4,
            'figure_type' => 'simulated',
        ];
    }
}
