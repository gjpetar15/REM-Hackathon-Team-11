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
 * The only page a signed-in but not approved user can open: "Request
 * declined", for accounts rejected under the old sign-up flow. Anyone else
 * is sent where they belong.
 */
class AccountStatusController extends Controller
{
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
