<?php

namespace App\Http\Controllers;

use App\Enums\AccountStatus;
use App\Http\Middleware\EnsureAccountIsApproved;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The only pages a signed-in but not (yet) approved user can open.
 * Each page sends users with a different status where they belong.
 */
class AccountStatusController extends Controller
{
    public function pending(Request $request, #[CurrentUser] User $user): Response|RedirectResponse
    {
        if ($user->account_status !== AccountStatus::Pending) {
            return EnsureAccountIsApproved::redirectFor($request, $user);
        }

        return Inertia::render('auth/account-pending', [
            'name' => $user->name,
            'email' => $user->email,
            'requestedAt' => $user->created_at?->toIso8601String(),
        ]);
    }

    public function declined(Request $request, #[CurrentUser] User $user): Response|RedirectResponse
    {
        if ($user->account_status !== AccountStatus::Rejected) {
            return EnsureAccountIsApproved::redirectFor($request, $user);
        }

        return Inertia::render('auth/account-declined', [
            'reason' => $user->status_note,
        ]);
    }
}
