<?php

namespace App\Http\Controllers\Admin;

use App\Actions\ReviewInvestmentPlan;
use App\Enums\PlanStatus;
use App\Models\InvestmentPlan;
use App\Models\PlanAllocation;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PlansController
{
    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'status' => ['nullable', Rule::in(array_column(PlanStatus::cases(), 'value'))],
        ]);
        $status = $validated['status'] ?? PlanStatus::Submitted->value;

        $plans = InvestmentPlan::query()
            ->with('investor')
            ->where('status', $status)
            ->orderByDesc('submitted_at')
            ->orderByDesc('created_at')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('admin/plans/index', [
            'plans' => $plans->through(fn (InvestmentPlan $plan): array => [
                'id' => $plan->id,
                'investor' => $plan->investor->name,
                'email' => $plan->investor->email,
                'capitalEur' => (float) $plan->total_capital_eur,
                'status' => $plan->status->value,
                'submittedAt' => $plan->submitted_at?->toIso8601String(),
            ]),
            'filters' => ['status' => $status],
            'statuses' => array_map(fn (PlanStatus $value): string => $value->value, PlanStatus::cases()),
        ]);
    }

    public function show(InvestmentPlan $plan, #[CurrentUser] User $admin): Response
    {
        Gate::forUser($admin)->authorize('view', $plan);

        $plan->load(['investor', 'allocations.category']);
        $weightedReturn = 0.0;
        $hasReturnData = $plan->allocations->isNotEmpty();

        $allocations = $plan->allocations->map(function (PlanAllocation $allocation) use ($plan, &$weightedReturn, &$hasReturnData): array {
            $category = $allocation->category;
            $returnPct = $category->historical_return_pct;
            if ($returnPct === null) {
                $hasReturnData = false;
            } else {
                $weightedReturn += (float) $allocation->percent * (float) $returnPct / 100;
            }

            return [
                'category' => $category->localized('name'),
                'percent' => (float) $allocation->percent,
                'amountEur' => round((float) $plan->total_capital_eur * (float) $allocation->percent / 100, 2),
                'historicalReturnPct' => $returnPct === null ? null : (float) $returnPct,
            ];
        })->values();

        return Inertia::render('admin/plans/show', [
            'plan' => [
                'id' => $plan->id,
                'investor' => [
                    'name' => $plan->investor->name,
                    'email' => $plan->investor->email,
                ],
                'capitalEur' => (float) $plan->total_capital_eur,
                'status' => $plan->status->value,
                'allocations' => $allocations,
                'weightedReturnPct' => $hasReturnData ? round($weightedReturn, 2) : null,
                'submittedAt' => $plan->submitted_at?->toIso8601String(),
                'reviewedAt' => $plan->reviewed_at?->toIso8601String(),
                'adminNote' => $plan->admin_note,
            ],
            'canReview' => $admin->can('review', $plan),
        ]);
    }

    public function review(Request $request, InvestmentPlan $plan, #[CurrentUser] User $admin, ReviewInvestmentPlan $review): RedirectResponse
    {
        Gate::forUser($admin)->authorize('review', $plan);
        $validated = $request->validate([
            'admin_note' => ['nullable', 'string', 'max:5000'],
        ]);

        $review->handle(
            $admin,
            $plan,
            filled($validated['admin_note'] ?? null) ? trim($validated['admin_note']) : null,
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The plan was marked as reviewed.')]);

        return to_route('admin.plans.show', $plan);
    }
}
