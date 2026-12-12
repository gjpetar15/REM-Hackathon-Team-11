<?php

namespace Database\Factories;

use App\Models\InvestmentPlan;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<InvestmentPlan>
 */
class InvestmentPlanFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'status' => 'draft',
            'amount' => fake()->randomFloat(2, 10000, 500000),
            'weighted_return' => null,
            'submitted_at' => null,
            'figure_type' => 'simulated',
        ];
    }
}
