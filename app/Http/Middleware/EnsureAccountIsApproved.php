<?php

namespace App\Http\Middleware;

use App\Enums\AccountStatus;
use App\Models\User;
use Closure;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * The approval gate (route middleware alias "approved"): being signed in is
 * not enough, only approved accounts get past this.
 *
 *  - pending     → invited, invitation not accepted yet (task 18): signed
 *                  out, back to login with a message
 *  - rejected    → "Request declined" page (accounts from the old sign-up flow)
 *  - deactivated → signed out, back to login with a message
 */
class EnsureAccountIsApproved
{
    /**
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user === null || $user->isApproved()) {
            return $next($request);
        }

        return self::redirectFor($request, $user);
    }

    /**
     * Where a signed-in user belongs, based on their account status.
     */
    public static function redirectFor(Request $request, User $user): RedirectResponse
    {
        return match ($user->account_status) {
            AccountStatus::Approved => to_route('dashboard'),
            AccountStatus::Pending => self::signOut($request, __('Your invitation has not been accepted yet. Use the link in the invitation email, or ask REM for a new one.')),
            AccountStatus::Rejected => to_route('account.declined'),
            AccountStatus::Deactivated => self::signOut($request, __('Your account has been deactivated. Please contact REM.')),
        };
    }

    private static function signOut(Request $request, string $message): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return to_route('login')->with('status', $message);
    }
}
