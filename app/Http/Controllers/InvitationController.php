<?php

namespace App\Http\Controllers;

use App\Actions\Investors\AcceptInvitation;
use App\Concerns\PasswordValidationRules;
use App\Enums\Role;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The invitation link (task 18): the investor sets a password, accepts the
 * privacy policy and is signed straight in. Guests only.
 */
class InvitationController extends Controller
{
    use PasswordValidationRules;

    public function show(Request $request, string $token): Response
    {
        $invitee = AcceptInvitation::findInvitee((string) $request->query('email', ''), $token);

        return Inertia::render('auth/accept-invitation', [
            'valid' => $invitee !== null,
            'token' => $token,
            // Only revealed for a valid link: an old link must not confirm an account exists.
            'email' => $invitee?->email,
            'name' => $invitee?->name,
            'forAdmin' => $invitee?->role === Role::Admin,
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ]);
    }

    public function store(Request $request, AcceptInvitation $accept): RedirectResponse
    {
        $validated = $request->validate([
            'token' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255'],
            'password' => $this->passwordRules(),
            'privacy' => ['accepted'],
        ]);

        $user = $accept->handle($validated['email'], $validated['token'], $validated['password']);

        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Welcome to REM INVEST! Your account is active.')]);
        Inertia::flash('entrance', true);

        return $user->isAdmin() ? to_route('admin.index') : to_route('dashboard');
    }
}
