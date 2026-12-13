<?php

namespace App\Policies;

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
     * Create an account (invitation only, task 18): an investor, or another
     * admin. Existing accounts never change role.
     */
    public function create(User $user): bool
    {
        return $user->isAdmin();
    }

    /**
     * (Re)send the invitation of an account that has not accepted it yet.
     */
    public function invite(User $user, User $model): bool
    {
        return $user->isAdmin() && $model->isInvited();
    }

    /**
     * Deactivate or reactivate an account.
     */
    public function changeStatus(User $user, User $model): bool
    {
        return $user->isAdmin() && ! $user->is($model);
    }
}
