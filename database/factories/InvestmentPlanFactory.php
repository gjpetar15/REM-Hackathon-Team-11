<?php

namespace Database\Factories;

use App\Enums\PlanStatus;
use App\Models\InvestmentPlan;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<InvestmentPlan>
 */
class InvestmentPlanFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'investor_id' => User::factory(),
            'total_capital_eur' => fake()->randomElement([50000, 100000, 200000]),
            'status' => PlanStatus::Draft,
        ];
    }

    public function submitted(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => PlanStatus::Submitted,
            'submitted_at' => now(),
        ]);
    }

    public function reviewed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => PlanStatus::Reviewed,
            'submitted_at' => now()->subDay(),
            'reviewed_at' => now(),
        ]);
    }
}
