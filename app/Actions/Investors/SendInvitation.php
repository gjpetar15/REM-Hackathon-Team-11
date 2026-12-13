<?php

namespace App\Actions\Investors;

use App\Models\User;
use App\Notifications\InvestorInvitation;
use App\Support\Notify;
use Illuminate\Auth\Passwords\PasswordBroker;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Password;
use LogicException;

/**
 * Creates a fresh one-time invitation link for an invited investor and
 * emails it (task 18). A new link replaces the previous one. When the email
 * cannot be sent, the admin still gets the link to share another way.
 */
class SendInvitation
{
    public function handle(User $investor, User $admin): InvitationResult
    {
        Gate::forUser($admin)->authorize('invite', $investor);

        $token = self::broker()->createToken($investor);
        $investor->markInvited($admin);

        $expiresAt = now()->addMinutes((int) config('auth.passwords.invites.expire'));
        $url = route('invitation.show', ['token' => $token, 'email' => $investor->email]);

        $sent = Notify::send($investor, new InvestorInvitation($url, $expiresAt));

        return new InvitationResult($investor, $url, $expiresAt, $sent);
    }

    public static function broker(): PasswordBroker
    {
        $broker = Password::broker('invites');

        if (! $broker instanceof PasswordBroker) {
            throw new LogicException('The "invites" password broker is not configured.');
        }

        return $broker;
    }
}
