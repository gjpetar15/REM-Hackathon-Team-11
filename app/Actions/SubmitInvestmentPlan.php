<?php

namespace App\Actions;

use App\Enums\PlanStatus;
use App\Models\InvestmentPlan;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

/**
 * Confirms an investor's allocation plan for REM review (brief §03, MVP outcome).
 *
 * The only place a plan becomes "submitted". The client also validates, but
 * this re-checks everything on the server inside a transaction:
 * the caller owns the plan and is approved (policy), capital > 0, at least
 * one allocation, every category is active, and the total is exactly 100%.
 *
 * Task 07 provides the shared portfolio calculator (App\Domain\Portfolio);
 * the total check below can delegate to it once it lands.
 */
class SubmitInvestmentPlan
{
    /**
     * @throws AuthorizationException when the user may not submit this plan
     * @throws ValidationException when the plan is incomplete or not 100%
     */
    public function handle(User $user, InvestmentPlan $plan): InvestmentPlan
    {
        // InvestmentPlanPolicy::submit: the owner, with an approved account.
        Gate::forUser($user)->authorize('submit', $plan);

        return DB::transaction(function () use ($plan): InvestmentPlan {
            /** @var InvestmentPlan $plan */
            $plan = InvestmentPlan::query()
                ->with('allocations.category')
                ->lockForUpdate()
                ->findOrFail($plan->id);

            $this->validate($plan);

            $plan->forceFill([
                'status' => PlanStatus::Submitted,
                'submitted_at' => now(),
                'reviewed_at' => null,
                'reviewed_by' => null,
            ])->save();

            return $plan;
        });
    }

    /**
     * @throws ValidationException
     */
    protected function validate(InvestmentPlan $plan): void
    {
        if ((float) $plan->total_capital_eur <= 0) {
            throw ValidationException::withMessages([
                'total_capital_eur' => __('Enter the capital you plan to invest.'),
            ]);
        }

        if ($plan->allocations->isEmpty()) {
            throw ValidationException::withMessages([
                'allocations' => __('Select at least one category.'),
            ]);
        }

        if ($plan->allocations->contains(fn ($allocation) => ! $allocation->category->is_active)) {
            throw ValidationException::withMessages([
                'allocations' => __('One of the selected categories is no longer available.'),
            ]);
        }

        // Compare in basis points (1% = 100) so 33.33 + 33.33 + 33.34 is exactly 100%.
        $basisPoints = $plan->allocations->sum(
            fn ($allocation) => (int) round((float) $allocation->percent * 100),
        );

        if ($basisPoints !== 10000) {
            throw ValidationException::withMessages([
                'allocations' => __('The allocation must add up to exactly 100% (now :total%).', [
                    'total' => rtrim(rtrim(number_format($basisPoints / 100, 2, '.', ''), '0'), '.'),
                ]),
            ]);
        }
    }
}
