<?php

namespace Database\Factories;

use App\Models\InvestmentCategory;
use App\Models\Project;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Project>
 */
class ProjectFactory extends Factory
{
    public function definition(): array
    {
        return [
            'investment_category_id' => InvestmentCategory::factory(),
            'slug' => fake()->unique()->slug(),
            'name' => fake()->company(),
            'location' => fake()->city(),
            'status' => 'active',
            'outcome' => null,
            'invested_amount' => fake()->randomFloat(2, 25000, 500000),
            'target_value' => fake()->randomFloat(2, 50000, 700000),
            'target_return' => fake()->randomFloat(2, 5, 40),
            'realized_return' => null,
            'progress' => fake()->numberBetween(0, 100),
            'stage' => null,
            'image_path' => null,
            'image_disk' => null,
            'figure_type' => 'simulated',
        ];
    }
}
