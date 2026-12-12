<?php

namespace App\Http\Controllers;

use App\Actions\SaveInvestmentPlan;
use App\Actions\SubmitInvestmentPlan;
use App\Http\Requests\Investments\SaveInvestmentPlanRequest;
use App\Models\Category;
use App\Models\InvestmentPlan;
use App\Models\PlanAllocation;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

/**
 * My Investments (task 08): the investor's allocation plan. Always the
 * signed-in user's own plan; there is no plan ID in any of these routes.
 */
class InvestmentPlanController extends Controller
{
    public function show(#[CurrentUser] User $user): Response
    {
        $plan = $user->investmentPlan()->with('allocations')->first();

        $categories = Category::query()
            ->active()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $activeIds = $categories->modelKeys();

        return Inertia::render('investments/index', [
            'categories' => $categories->map(fn (Category $category): array => [
                'id' => $category->id,
                'slug' => $category->slug,
                'name' => $category->localized('name'),
                'description' => $category->localized('description'),
                'icon' => $category->icon,
                'historicalReturnPct' => $category->historical_return_pct === null ? null : (float) $category->historical_return_pct,
                'returnPeriodLabel' => $category->return_period_label,
                'returnFigureType' => $category->return_figure_type->value,
            ])->values(),

            // Only what the page needs: never the admin's internal note.
            'plan' => $plan === null ? null : [
                'status' => $plan->status->value,
                'totalCapitalEur' => (float) $plan->total_capital_eur,
                'submittedAt' => $plan->submitted_at?->toIso8601String(),
                'reviewedAt' => $plan->reviewed_at?->toIso8601String(),
                'allocations' => $plan->allocations
                    ->filter(fn (PlanAllocation $allocation): bool => in_array($allocation->category_id, $activeIds, true))
                    ->map(fn (PlanAllocation $allocation): array => [
                        'categoryId' => $allocation->category_id,
                        'percent' => (float) $allocation->percent,
                    ])
                    ->values(),
            ],

            'canEdit' => $plan === null
                ? $user->can('create', InvestmentPlan::class)
                : $user->can('update', $plan),
        ]);
    }

    /**
     * Save draft: allowed at any total.
     */
    public function update(SaveInvestmentPlanRequest $request, #[CurrentUser] User $user, SaveInvestmentPlan $save): RedirectResponse
    {
        $save->handle($user, $request->capital(), $request->allocations());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Draft saved.')]);

        return to_route('investments.index');
    }

    /**
     * Confirm plan: saves and submits in one transaction. If the server-side
     * check fails (e.g. not 100%), nothing is stored and the form keeps the
     * investor's input.
     */
    public function submit(
        SaveInvestmentPlanRequest $request,
        #[CurrentUser] User $user,
        SaveInvestmentPlan $save,
        SubmitInvestmentPlan $submit,
    ): RedirectResponse {
        DB::transaction(function () use ($request, $user, $save, $submit): void {
            $plan = $save->handle($user, $request->capital(), $request->allocations());

            $submit->handle($user, $plan);
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Plan submitted for REM review.')]);

        return to_route('investments.index');
    }
}
