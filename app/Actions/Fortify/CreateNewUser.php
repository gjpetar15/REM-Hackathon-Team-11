<?php

namespace App\Actions\Fortify;

use App\Concerns\ProfileValidationRules;
use App\Models\User;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Contracts\CreatesNewUsers;

/**
 * Public "Request access" sign-up (task 05). The new account is always an
 * investor with status "pending" (column defaults, task 02): role and status
 * are never read from the request. An admin approves it later (task 14).
 */
class CreateNewUser implements CreatesNewUsers
{
    use ProfileValidationRules;

    /**
     * Sign-up attempts allowed per IP address per hour. Generous enough for a
     * room full of people on the same Wi-Fi at the demo.
     */
    private const MAX_ATTEMPTS_PER_HOUR = 10;

    /**
     * Validate and create a newly registered user.
     *
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        $this->ensureIsNotRateLimited();

        Validator::make($input, [
            ...$this->profileRules(),
            'phone' => ['nullable', 'string', 'max:30', 'regex:/^[0-9+()\/.\s-]{6,30}$/'],
            // Single password field with a show/hide toggle (Figma 01a), no confirmation.
            'password' => ['required', 'string', Password::default()],
            'privacy' => ['accepted'],
        ])->validate();

        return User::create([
            'name' => $input['name'],
            'email' => $input['email'],
            'phone' => filled($input['phone'] ?? null) ? $input['phone'] : null,
            'password' => $input['password'],
            'privacy_accepted_at' => now(),
            'locale' => app()->getLocale(),
        ]);
    }

    /**
     * Counts every attempt (also failed ones), so the form can't be used to
     * mass-create accounts or to probe which emails are registered.
     *
     * @throws ValidationException
     */
    private function ensureIsNotRateLimited(): void
    {
        $key = 'register:'.request()->ip();

        if (RateLimiter::tooManyAttempts($key, self::MAX_ATTEMPTS_PER_HOUR)) {
            throw ValidationException::withMessages([
                'email' => __('Too many sign-up attempts. Please try again later.'),
            ]);
        }

        RateLimiter::hit($key, 3600);
    }
}
