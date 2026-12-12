<?php

namespace Database\Factories;

use App\Enums\UpdateKind;
use App\Models\Project;
use App\Models\ProjectUpdate;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProjectUpdate>
 */
class ProjectUpdateFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'project_id' => Project::factory(),
            'title_mk' => fake()->sentence(4),
            'title_en' => fake()->sentence(4),
            'body_mk' => fake()->paragraph(),
            'body_en' => fake()->paragraph(),
            'kind' => UpdateKind::Progress,
            'published_at' => now()->subDay(),
        ];
    }

    public function draft(): static
    {
        return $this->state(fn (array $attributes) => [
            'published_at' => null,
        ]);
    }
}
