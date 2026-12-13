<?php

namespace Database\Factories;

use App\Models\Payment;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Payment>
 */
class PaymentFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'investor_id' => User::factory(),
            'amount_eur' => 50000,
            'paid_on' => now()->toDateString(),
            'reference' => null,
            'note' => null,
            'created_by' => null,
        ];
    }
}
