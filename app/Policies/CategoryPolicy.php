<?php

namespace App\Policies;

use App\Models\Category;
use App\Models\User;

/**
 * Approved users read active categories; only admins manage them (task 15).
 */
class CategoryPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isApproved();
    }

    public function view(User $user, Category $category): bool
    {
        return $user->isAdmin() || ($user->isApproved() && $category->is_active);
    }

    public function create(User $user): bool
    {
        return $user->isAdmin();
    }

    public function update(User $user, Category $category): bool
    {
        return $user->isAdmin();
    }

    public function delete(User $user, Category $category): bool
    {
        return $user->isAdmin();
    }
}
