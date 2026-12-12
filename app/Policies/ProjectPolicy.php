<?php

namespace App\Policies;

use App\Models\Project;
use App\Models\User;

/**
 * Approved users read published projects; only admins manage them (task 15).
 */
class ProjectPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isApproved();
    }

    public function view(User $user, Project $project): bool
    {
        return $user->isAdmin() || ($user->isApproved() && $project->is_published);
    }

    public function create(User $user): bool
    {
        return $user->isAdmin();
    }

    public function update(User $user, Project $project): bool
    {
        return $user->isAdmin();
    }

    public function delete(User $user, Project $project): bool
    {
        return $user->isAdmin();
    }
}
