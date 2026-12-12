<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AccountStatus;
use App\Enums\Role;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class UsersController
{
    public function index(Request $request, #[CurrentUser] User $admin): Response
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(array_column(AccountStatus::cases(), 'value'))],
        ]);

        $search = trim($validated['search'] ?? '');
        $status = $validated['status'] ?? '';

        $users = User::query()
            ->with('investmentPlan')
            ->when($search !== '', fn ($query) => $query->where(function ($query) use ($search): void {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            }))
            ->when($status !== '', fn ($query) => $query->where('account_status', $status))
            ->orderByDesc('created_at')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('admin/users/index', [
            'users' => $users->through(fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role->value,
                'status' => $user->account_status->value,
                'statusNote' => $user->status_note,
                'planStatus' => $user->investmentPlan?->status->value,
                'createdAt' => $user->created_at?->toIso8601String(),
                'isSelf' => $user->is($admin),
            ]),
            'filters' => ['search' => $search, 'status' => $status],
            'statuses' => array_map(fn (AccountStatus $value): string => $value->value, AccountStatus::cases()),
        ]);
    }

    public function changeStatus(Request $request, User $user, #[CurrentUser] User $admin): RedirectResponse
    {
        Gate::forUser($admin)->authorize('changeStatus', $user);
        $validated = $request->validate([
            'status' => ['required', Rule::in([
                AccountStatus::Approved->value,
                AccountStatus::Rejected->value,
                AccountStatus::Deactivated->value,
            ])],
            'reason' => ['nullable', 'string', 'max:2000'],
        ]);
        $status = AccountStatus::from($validated['status']);
        $this->ensureAnAdminRemains($user, $status);

        DB::transaction(fn () => $user->changeAccountStatus(
            $status,
            $admin,
            $status === AccountStatus::Rejected && filled($validated['reason'] ?? null)
                ? trim($validated['reason'])
                : null,
        ));

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The account status was updated.')]);

        return back();
    }

    public function changeRole(Request $request, User $user, #[CurrentUser] User $admin): RedirectResponse
    {
        Gate::forUser($admin)->authorize('changeRole', $user);
        $validated = $request->validate([
            'role' => ['required', Rule::in(array_column(Role::cases(), 'value'))],
        ]);
        $role = Role::from($validated['role']);
        $this->ensureAnAdminRemains($user, null, $role);

        DB::transaction(fn () => $user->changeRole($role));

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The user role was updated.')]);

        return back();
    }

    private function ensureAnAdminRemains(User $target, ?AccountStatus $status = null, ?Role $role = null): void
    {
        $remainsAdmin = ($role ?? $target->role) === Role::Admin
            && ($status ?? $target->account_status) === AccountStatus::Approved;

        if ($remainsAdmin || ! $target->isAdmin()) {
            return;
        }

        $anotherAdminExists = User::query()
            ->whereKeyNot($target->id)
            ->where('role', Role::Admin)
            ->where('account_status', AccountStatus::Approved)
            ->exists();

        if (! $anotherAdminExists) {
            throw ValidationException::withMessages([
                'status' => __('At least one approved admin account must remain active.'),
            ]);
        }
    }
}
