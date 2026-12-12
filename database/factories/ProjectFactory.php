<?php

namespace Database\Factories;

use App\Enums\FigureType;
use App\Enums\ProjectStatus;
use App\Models\Category;
use App\Models\Project;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Project>
 */
class ProjectFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->lastName().' Residence';
        $invested = fake()->numberBetween(50, 400) * 1000;

        return [
            'slug' => Str::slug($name),
            'name' => $name,
            'category_id' => Category::factory(),
            'location' => 'Скопје',
            'summary_mk' => fake()->sentence(),
            'summary_en' => fake()->sentence(),
            'status' => ProjectStatus::Active,
            'invested_amount_eur' => $invested,
            'target_value_eur' => (int) round($invested * 1.25),
            'target_return_pct' => 25,
            'progress_pct' => fake()->numberBetween(10, 90),
            'figure_type' => FigureType::Simulated,
            'started_on' => now()->subMonths(6),
            'is_published' => true,
        ];
    }

    public function unpublished(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_published' => false,
        ]);
    }

    public function completed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => ProjectStatus::Completed,
            'progress_pct' => 100,
            'realized_return_pct' => 29.4,
            'completed_on' => now()->subMonth(),
        ]);
    }
}
