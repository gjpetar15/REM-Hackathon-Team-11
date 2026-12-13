<?php

namespace App\Policies;

use App\Enums\AccountStatus;
use App\Enums\Role;
use App\Models\User;

/**
 * Admins manage accounts (task 14): roles and deactivation, and since
 * task 18 they create investors and send their invitations. Nobody can
 * change their own status or role.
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
     * Create an investor account (invitation only, task 18).
     */
    public function create(User $user): bool
    {
        return $user->isAdmin();
    }

    /**
     * (Re)send the invitation of an investor who has not accepted it yet.
     */
    public function invite(User $user, User $model): bool
    {
        return $user->isAdmin() && $model->role === Role::Investor && $model->isInvited();
    }

    /**
     * Deactivate or reactivate an account.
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
