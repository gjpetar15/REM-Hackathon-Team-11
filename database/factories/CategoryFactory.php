<?php

namespace Database\Factories;

use App\Enums\FigureType;
use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Category>
 */
class CategoryFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = rtrim(fake()->unique()->sentence(3), '.');

        return [
            'slug' => Str::slug($name),
            'name_mk' => $name,
            'name_en' => $name,
            'description_mk' => fake()->sentence(),
            'description_en' => fake()->sentence(),
            'icon' => 'building',
            'historical_return_pct' => fake()->randomFloat(2, 5, 35),
            'return_period_label' => '2019–2024',
            'return_figure_type' => FigureType::Simulated,
            'sort_order' => fake()->numberBetween(1, 10),
            'is_active' => true,
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_active' => false,
        ]);
    }
}
