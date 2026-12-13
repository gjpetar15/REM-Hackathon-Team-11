<?php

namespace Database\Factories;

use App\Enums\AccountStatus;
use App\Enums\Locale;
use App\Enums\Role;
use App\Enums\Visibility;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * Note: the factory default is an APPROVED investor, so tests and seeders
 * get a usable account. Real sign-ups start as pending (database default);
 * use ->pending(), ->rejected(), ->deactivated() or ->admin() as needed.
 *
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
            'two_factor_secret' => null,
            'two_factor_recovery_codes' => null,
            'two_factor_confirmed_at' => null,
            'role' => Role::Investor,
            'account_status' => AccountStatus::Approved,
            'visibility' => Visibility::Anonymous,
            'locale' => Locale::Mk,
            'privacy_accepted_at' => now(),
        ];
    }

    /**
     * A REM admin (approved).
     */
    public function admin(): static
    {
        return $this->state(fn (array $attributes) => [
            'role' => Role::Admin,
        ]);
    }

    /**
     * A fresh sign-up waiting for admin approval.
     */
    public function pending(): static
    {
        return $this->state(fn (array $attributes) => [
            'account_status' => AccountStatus::Pending,
        ]);
    }

    /**
     * Created by an admin, invitation not accepted yet (task 18): no usable
     * password, email not verified, privacy not accepted.
     */
    public function invited(): static
    {
        return $this->state(fn (array $attributes) => [
            'account_status' => AccountStatus::Pending,
            'email_verified_at' => null,
            'password' => Str::password(64),
            'privacy_accepted_at' => null,
            'invited_at' => now(),
        ]);
    }

    /**
     * A sign-up an admin declined, optionally with the reason shown to the user.
     */
    public function rejected(?string $note = null): static
    {
        return $this->state(fn (array $attributes) => [
            'account_status' => AccountStatus::Rejected,
            'status_changed_at' => now(),
            'status_note' => $note,
        ]);
    }

    /**
     * A previously approved account that an admin switched off.
     */
    public function deactivated(): static
    {
        return $this->state(fn (array $attributes) => [
            'account_status' => AccountStatus::Deactivated,
            'status_changed_at' => now(),
        ]);
    }

    /**
     * An investor who agreed to show their real name to other investors.
     */
    public function visible(): static
    {
        return $this->state(fn (array $attributes) => [
            'visibility' => Visibility::Visible,
        ]);
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }

    /**
     * Indicate that the model has two-factor authentication configured.
     */
    public function withTwoFactor(): static
    {
        return $this->state(fn (array $attributes) => [
            'two_factor_secret' => encrypt('secret'),
            'two_factor_recovery_codes' => encrypt(json_encode(['recovery-code-1'])),
            'two_factor_confirmed_at' => now(),
        ]);
    }
}
