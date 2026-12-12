<?php

namespace App\Policies;

use App\Enums\AccountStatus;
use App\Enums\Role;
use App\Models\User;

/**
 * Admins manage accounts (access requests, roles, deactivation, task 14).
 * Nobody can approve themselves or change their own role.
 */
class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdmin();
    }

    public function view(User $user, User $model): bool
    {
        return $user->isAdmin() || $user->is($model);
    }

    /**
     * Approve, reject, deactivate or reactivate an account.
     */
    public function changeStatus(User $user, User $model): bool
    {
        return $user->isAdmin() && ! $user->is($model);
    }

    public function changeRole(User $user, User $model): bool
    {
        return $user->isAdmin()
            && ! $user->is($model)
            && $model->account_status === AccountStatus::Approved
            && in_array($model->role, [Role::Admin, Role::Investor], true);
    }
}
