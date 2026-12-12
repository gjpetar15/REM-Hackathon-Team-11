<?php

namespace App\Policies;

use App\Models\ProjectUpdate;
use App\Models\User;

/**
 * Approved users read published updates of published projects; only admins
 * manage them (task 15).
 */
class ProjectUpdatePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isApproved();
    }

    public function view(User $user, ProjectUpdate $update): bool
    {
        if ($user->isAdmin()) {
            return true;
        }

        return $user->isApproved() && $update->isPublished() && $update->project->is_published;
    }

    public function create(User $user): bool
    {
        return $user->isAdmin();
    }

    public function update(User $user, ProjectUpdate $update): bool
    {
        return $user->isAdmin();
    }

    public function delete(User $user, ProjectUpdate $update): bool
    {
        return $user->isAdmin();
    }
}
