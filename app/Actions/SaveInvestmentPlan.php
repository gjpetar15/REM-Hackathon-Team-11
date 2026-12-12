<?php

namespace App\Actions;

use App\Enums\PlanStatus;
use App\Models\InvestmentPlan;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

/**
 * Stores the investor's plan as a draft (task 08): creates it on first save,
 * replaces the capital and the allocations, and drops categories that were
 * unselected. Any change to a submitted or reviewed plan sends it back to
 * draft, so it has to be confirmed again (App\Actions\SubmitInvestmentPlan).
 */
class SaveInvestmentPlan
{
    /**
     * @param  list<array{category_id: int, percent: int|float|string}>  $allocations
     *
     * @throws AuthorizationException when the user may not create or edit the plan
     */
    public function handle(User $user, int|float|string $capital, array $allocations): InvestmentPlan
    {
        return DB::transaction(function () use ($user, $capital, $allocations): InvestmentPlan {
            $plan = $user->investmentPlan()->lockForUpdate()->first();

            if ($plan === null) {
                Gate::forUser($user)->authorize('create', InvestmentPlan::class);

                $plan = new InvestmentPlan;
                $plan->investor()->associate($user);
            } else {
                Gate::forUser($user)->authorize('update', $plan);
            }

            $plan->forceFill([
                'total_capital_eur' => $capital,
                'status' => PlanStatus::Draft,
                'submitted_at' => null,
                'reviewed_at' => null,
                'reviewed_by' => null,
            ])->save();

            $categoryIds = array_map(fn (array $allocation): int => $allocation['category_id'], $allocations);

            $plan->allocations()->whereNotIn('category_id', $categoryIds)->delete();

            foreach ($allocations as $allocation) {
                $plan->allocations()->updateOrCreate(
                    ['category_id' => $allocation['category_id']],
                    ['percent' => $allocation['percent']],
                );
            }

            return $plan->load('allocations');
        });
    }
}
