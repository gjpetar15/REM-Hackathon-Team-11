<?php

namespace App\Policies;

use App\Models\Allocation;
use App\Models\User;

/**
 * Task 18 rules for allocations:
 *
 *  - an investor only sees and touches their own allocations, and only
 *    while they are pending (confirmed = locked);
 *  - admins see all of them and confirm or decline pending ones, but never
 *    change an investor's amounts.
 */
class AllocationPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdmin();
    }

    public function view(User $user, Allocation $allocation): bool
    {
        return $user->isAdmin() || $this->owns($user, $allocation);
    }

    public function create(User $user): bool
    {
        return $user->isApprovedInvestor();
    }

    public function update(User $user, Allocation $allocation): bool
    {
        return $this->owns($user, $allocation) && $allocation->isPending();
    }

    public function withdraw(User $user, Allocation $allocation): bool
    {
        return $this->owns($user, $allocation) && $allocation->isPending();
    }

    public function confirm(User $user, Allocation $allocation): bool
    {
        return $user->isAdmin() && $allocation->isPending();
    }

    public function decline(User $user, Allocation $allocation): bool
    {
        return $user->isAdmin() && $allocation->isPending();
    }

    private function owns(User $user, Allocation $allocation): bool
    {
        return $user->isApprovedInvestor() && $allocation->isOwnedBy($user);
    }
}
