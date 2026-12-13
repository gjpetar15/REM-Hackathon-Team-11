<?php

namespace App\Http\Responses;

use App\Http\Middleware\EnsureAccountIsApproved;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;
use Laravel\Fortify\Contracts\TwoFactorLoginResponse as TwoFactorLoginResponseContract;
use Symfony\Component\HttpFoundation\Response;

/**
 * Where a user lands after signing in (with or without 2FA), by role and
 * account status: admins → admin area, approved investors → dashboard,
 * rejected → "Request declined", pending (invited, not accepted yet) and
 * deactivated → signed straight out again with a message.
 */
class LoginResponse implements LoginResponseContract, TwoFactorLoginResponseContract
{
    /**
     * @param  Request  $request
     */
    public function toResponse($request): Response
    {
        if ($request->wantsJson()) {
            return new JsonResponse(['two_factor' => false]);
        }

        $user = $request->user();

        if ($user === null) {
            return to_route('login');
        }

        if ($user->isAdmin()) {
            return redirect()->intended(route('admin.index'));
        }

        if ($user->isApproved()) {
            return redirect()->intended(route('dashboard'));
        }

        return EnsureAccountIsApproved::redirectFor($request, $user);
    }
}
