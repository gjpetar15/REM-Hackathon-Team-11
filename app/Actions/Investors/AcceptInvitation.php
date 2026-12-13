<?php

namespace App\Actions\Investors;

use App\Models\User;
use App\Support\UnallocatedReminders;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * The investor opens the invitation link and sets a password (task 18).
 * The link works once, only for an account that is still invited, and only
 * until it expires.
 */
class AcceptInvitation
{
    /**
     * The invited account the link belongs to, or null when the link is
     * unknown, used or expired.
     */
    public static function findInvitee(string $email, string $token): ?User
    {
        $user = User::query()->where('email', Str::lower($email))->first();

        if ($user === null || ! $user->isInvited() || ! SendInvitation::broker()->tokenExists($user, $token)) {
            return null;
        }

        return $user;
    }

    /**
     * @throws ValidationException when the link is invalid or expired
     */
    public function handle(string $email, string $token, string $password): User
    {
        $user = self::findInvitee($email, $token);

        if ($user === null) {
            throw ValidationException::withMessages([
                'email' => __('This invitation link is invalid or has expired. Ask REM to send you a new one.'),
            ]);
        }

        DB::transaction(function () use ($user, $password): void {
            $user->acceptInvitation($password);
            SendInvitation::broker()->deleteToken($user);
        });

        // Their payments are waiting: the reminder clock starts now.
        UnallocatedReminders::restart($user);

        return $user;
    }
}
