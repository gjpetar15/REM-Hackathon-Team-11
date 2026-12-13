<?php

namespace App\Http\Controllers;

use App\Concerns\ProfileValidationRules;
use App\Enums\Visibility;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Profile & privacy (brief §03): the investor's name, whether other
 * investors see that name or the anonymous alias, language and sign-out.
 *
 * Each action writes exactly one validated attribute (name or visibility),
 * so role, account status and public_alias can never change from here
 * (task 03). Financial data is never part of the public identity.
 */
class InvestorProfileController extends Controller
{
    use ProfileValidationRules;

    public function show(#[CurrentUser] User $user): Response
    {
        return Inertia::render('profile/show', [
            // The investor's own alias, for the "How other investors see me" preview.
            'publicAlias' => $user->public_alias,
            // What PublicInvestorResource returns for this investor right now.
            'publicDisplayName' => $user->publicDisplayName(),
            // Reminder emails and push on this device (task 18).
            'notifications' => NotificationsController::settingsFor($user),
        ]);
    }

    public function updateName(Request $request, #[CurrentUser] User $user): RedirectResponse
    {
        $validated = $request->validate(['name' => $this->nameRules()]);

        $user->update(['name' => $validated['name']]);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Profile updated.')]);

        return to_route('profile.show');
    }

    public function updateVisibility(Request $request, #[CurrentUser] User $user): RedirectResponse
    {
        $validated = $request->validate([
            'visibility' => ['required', Rule::enum(Visibility::class)],
        ]);

        $user->update(['visibility' => Visibility::from($validated['visibility'])]);

        return to_route('profile.show');
    }
}
