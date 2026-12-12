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
 * The approval gate (route middleware alias "approved"). Sign-up is public,
 * so being signed in is not enough: only approved accounts get past this.
 *
 *  - pending     → "Request pending" page
 *  - rejected    → "Request declined" page (with the admin's reason)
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
            AccountStatus::Pending => to_route('account.pending'),
            AccountStatus::Rejected => to_route('account.declined'),
            AccountStatus::Deactivated => self::signOut($request),
        };
    }

    private static function signOut(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return to_route('login')->with('status', __('Your account has been deactivated. Please contact REM.'));
    }
}
