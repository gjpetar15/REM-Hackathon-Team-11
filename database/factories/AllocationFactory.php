<?php

namespace Database\Factories;

use App\Enums\AllocationStatus;
use App\Models\Allocation;
use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Allocation>
 */
class AllocationFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'investor_id' => User::factory(),
            'project_id' => Project::factory(),
            'amount_eur' => 10000,
            'status' => AllocationStatus::Pending,
            'submitted_at' => now(),
        ];
    }

    public function confirmed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => AllocationStatus::Confirmed,
            'decided_at' => now(),
        ]);
    }

    public function declined(string $reason = 'Fully funded'): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => AllocationStatus::Declined,
            'decided_at' => now(),
            'decline_reason' => $reason,
        ]);
    }

    public function withdrawn(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => AllocationStatus::Withdrawn,
            'decided_at' => now(),
        ]);
    }
}
