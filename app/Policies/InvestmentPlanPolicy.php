<?php

namespace App\Policies;

use App\Enums\PlanStatus;
use App\Models\InvestmentPlan;
use App\Models\User;

/**
 * An investor only ever touches their own plan; admins read every plan and
 * review submitted ones, but never edit an investor's allocations.
 */
class InvestmentPlanPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdmin();
    }

    public function view(User $user, InvestmentPlan $plan): bool
    {
        return $user->isAdmin() || $this->owns($user, $plan);
    }

    /**
     * One plan per investor in the MVP.
     */
    public function create(User $user): bool
    {
        return $user->isApprovedInvestor() && ! $user->investmentPlan()->exists();
    }

    /**
     * Editing a submitted plan moves it back to draft (handled by the update action).
     */
    public function update(User $user, InvestmentPlan $plan): bool
    {
        return $this->owns($user, $plan);
    }

    public function submit(User $user, InvestmentPlan $plan): bool
    {
        return $this->owns($user, $plan);
    }

    public function delete(User $user, InvestmentPlan $plan): bool
    {
        return $this->owns($user, $plan);
    }

    /**
     * Mark as reviewed and add the internal note (task 14).
     */
    public function review(User $user, InvestmentPlan $plan): bool
    {
        return $user->isAdmin() && $plan->status === PlanStatus::Submitted;
    }

    private function owns(User $user, InvestmentPlan $plan): bool
    {
        return $user->isApproved() && $plan->isOwnedBy($user);
    }
}
