<?php

namespace App\Actions;

use App\Enums\PlanStatus;
use App\Models\InvestmentPlan;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class ReviewInvestmentPlan
{
    /**
     * @throws AuthorizationException when the plan is not submitted or the actor is not an admin
     */
    public function handle(User $admin, InvestmentPlan $plan, ?string $note): InvestmentPlan
    {
        return DB::transaction(function () use ($admin, $plan, $note): InvestmentPlan {
            $lockedPlan = InvestmentPlan::query()
                ->lockForUpdate()
                ->findOrFail($plan->id);

            Gate::forUser($admin)->authorize('review', $lockedPlan);

            $lockedPlan->forceFill([
                'status' => PlanStatus::Reviewed,
                'reviewed_at' => now(),
                'reviewed_by' => $admin->id,
                'admin_note' => $note,
            ])->save();

            return $lockedPlan;
        });
    }
}
