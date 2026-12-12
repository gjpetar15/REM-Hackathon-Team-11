<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AccountStatus;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AccessRequestsController
{
    public function index(): Response
    {
        $requests = User::query()
            ->where('account_status', AccountStatus::Pending)
            ->latest()
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('admin/access-requests/index', [
            'requests' => $requests->through(fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'createdAt' => $user->created_at?->toIso8601String(),
                'emailVerifiedAt' => $user->email_verified_at?->toIso8601String(),
            ]),
            'pendingCount' => User::query()->where('account_status', AccountStatus::Pending)->count(),
        ]);
    }

    public function approve(User $user, #[CurrentUser] User $admin): RedirectResponse
    {
        Gate::forUser($admin)->authorize('changeStatus', $user);
        $this->ensureCanBeApproved($user);

        DB::transaction(fn () => $user->changeAccountStatus(AccountStatus::Approved, $admin));

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The access request was approved.')]);

        return to_route('admin.access-requests.index');
    }

    public function reject(Request $request, User $user, #[CurrentUser] User $admin): RedirectResponse
    {
        Gate::forUser($admin)->authorize('changeStatus', $user);
        $validated = $request->validate([
            'reason' => ['nullable', 'string', 'max:2000'],
        ]);
        $this->ensurePending($user);

        DB::transaction(fn () => $user->changeAccountStatus(
            AccountStatus::Rejected,
            $admin,
            filled($validated['reason'] ?? null) ? trim($validated['reason']) : null,
        ));

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The access request was rejected.')]);

        return to_route('admin.access-requests.index');
    }

    private function ensureCanBeApproved(User $user): void
    {
        if (! in_array($user->account_status, [AccountStatus::Pending, AccountStatus::Rejected], true)) {
            throw ValidationException::withMessages([
                'status' => __('Only pending or rejected access requests can be approved.'),
            ]);
        }
    }

    private function ensurePending(User $user): void
    {
        if ($user->account_status !== AccountStatus::Pending) {
            throw ValidationException::withMessages([
                'status' => __('Only pending access requests can be rejected.'),
            ]);
        }
    }
}
