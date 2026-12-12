<?php

namespace Database\Factories;

use App\Models\InvestmentCategory;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<InvestmentCategory>
 */
class InvestmentCategoryFactory extends Factory
{
    public function definition(): array
    {
        return [
            'slug' => fake()->unique()->slug(),
            'name_mk' => fake()->words(3, true),
            'name_en' => fake()->words(3, true),
            'historical_return' => fake()->randomFloat(2, 5, 35),
            'figure_type' => 'simulated',
            'sort_order' => fake()->unique()->numberBetween(1, 1000),
        ];
    }
}
