<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\InvestmentPlan;
use App\Models\PlanAllocation;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PlanAllocation>
 */
class PlanAllocationFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'plan_id' => InvestmentPlan::factory(),
            'category_id' => Category::factory(),
            'percent' => 25,
        ];
    }
}
