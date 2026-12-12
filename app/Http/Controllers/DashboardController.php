<?php

namespace App\Http\Controllers;

use App\Domain\Portfolio\PortfolioCalculator;
use App\Enums\FigureType;
use App\Enums\ProjectStatus;
use App\Models\InvestmentPlan;
use App\Models\PlanAllocation;
use App\Models\Project;
use App\Models\ProjectUpdate;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Inertia\Inertia;
use Inertia\Response;
use InvalidArgumentException;

/**
 * Investor home (brief §03, Dashboard): the signed-in investor's capital and
 * plan, portfolio KPIs and recent activity at a glance.
 *
 * Plan data comes only from the signed-in user's own plan; project figures
 * and updates are the published REM projects every investor may see.
 * All figures are computed here with PortfolioCalculator (task 07), so the
 * page only displays them.
 */
class DashboardController extends Controller
{
    private const RECENT_UPDATES = 5;

    private const ACTIVE_PROJECTS = 3;

    public function __invoke(#[CurrentUser] User $user): Response
    {
        $projects = Project::query()->published()->get(['id', 'status', 'invested_amount_eur', 'target_value_eur']);

        $rows = [];
        foreach ($projects as $project) {
            $rows[] = [
                'status' => $project->status === ProjectStatus::Active ? 'active' : 'completed',
                'investedAmountEur' => $project->invested_amount_eur,
                'targetValueEur' => $project->target_value_eur,
            ];
        }
        $summary = PortfolioCalculator::projectsSummary($rows);

        return Inertia::render('dashboard', [
            'plan' => $this->plan($user->investmentPlan()->with('allocations.category')->first()),
            'projects' => [
                'activeCount' => $summary['activeCount'],
                'completedCount' => $summary['completedCount'],
                'profitEur' => $summary['profitEur'],
                // Project profit is simulated by definition (docs/portfolio-calculations.md).
                'profitFigureType' => FigureType::Simulated->value,
            ],
            'activeProjects' => $this->activeProjects(),
            'recentUpdates' => $this->recentUpdates(),
        ]);
    }

    /**
     * @return array<string, mixed>|null
     */
    private function plan(?InvestmentPlan $plan): ?array
    {
        if ($plan === null) {
            return null;
        }

        // Catalogue order, as in the design (Figma legend and category list).
        $allocations = array_values($plan->allocations
            ->sortBy(fn (PlanAllocation $allocation): array => [$allocation->category->sort_order, $allocation->category_id])
            ->all());
        $calculatorAllocations = array_map(fn (PlanAllocation $allocation): array => [
            'categoryId' => $allocation->category_id,
            'percent' => $allocation->percent,
        ], $allocations);

        $amounts = collect(PortfolioCalculator::allocationAmounts($plan->total_capital_eur, $calculatorAllocations))
            ->keyBy('categoryId');

        return [
            'status' => $plan->status->value,
            'totalCapitalEur' => (float) $plan->total_capital_eur,
            'weightedReturnPct' => $this->weightedReturn($allocations),
            'returnFigureType' => $this->returnFigureType($allocations),
            'allocations' => array_map(fn (PlanAllocation $allocation): array => [
                'categoryId' => $allocation->category_id,
                'slug' => $allocation->category->slug,
                'icon' => $allocation->category->icon,
                'name' => $allocation->category->localized('name'),
                'percent' => (float) $allocation->percent,
                'amountEur' => $amounts[$allocation->category_id]['amountEur'],
                'historicalReturnPct' => $allocation->category->historical_return_pct === null
                    ? null
                    : (float) $allocation->category->historical_return_pct,
                'figureType' => $allocation->category->return_figure_type->value,
            ], $allocations),
        ];
    }

    /**
     * Weighted historical return of the selected categories, or null when a
     * category has no historical return (or nothing is selected yet).
     *
     * @param  list<PlanAllocation>  $allocations
     */
    private function weightedReturn(array $allocations): ?float
    {
        if ($allocations === []) {
            return null;
        }

        try {
            return PortfolioCalculator::weightedReturn(
                array_map(fn (PlanAllocation $allocation): array => [
                    'categoryId' => $allocation->category_id,
                    'percent' => $allocation->percent,
                ], $allocations),
                array_map(fn (PlanAllocation $allocation): array => [
                    'categoryId' => $allocation->category_id,
                    'historicalReturnPct' => $allocation->category->historical_return_pct,
                ], $allocations),
            );
        } catch (InvalidArgumentException) {
            return null;
        }
    }

    /**
     * A weighted return built from any simulated category return is simulated
     * itself; otherwise it is historical.
     *
     * @param  list<PlanAllocation>  $allocations
     */
    private function returnFigureType(array $allocations): string
    {
        foreach ($allocations as $allocation) {
            if ($allocation->category->return_figure_type === FigureType::Simulated) {
                return FigureType::Simulated->value;
            }
        }

        return FigureType::Historical->value;
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function activeProjects(): array
    {
        return array_values(Project::query()
            ->published()
            ->where('status', ProjectStatus::Active)
            ->with('category:id,slug,name_mk,name_en')
            ->orderBy('id')
            ->limit(self::ACTIVE_PROJECTS)
            ->get()
            ->map(fn (Project $project): array => [
                'id' => $project->id,
                'slug' => $project->slug,
                'name' => $project->name,
                'location' => $project->location,
                'categoryName' => $project->category->localized('name'),
                'coverImageUrl' => $project->coverImageUrl(),
                'investedAmountEur' => (float) $project->invested_amount_eur,
                'targetValueEur' => $project->target_value_eur === null ? null : (float) $project->target_value_eur,
                'targetReturnPct' => $project->target_return_pct === null ? null : (float) $project->target_return_pct,
                'progressPct' => $project->progress_pct,
                'figureType' => $project->figure_type->value,
            ])
            ->all());
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function recentUpdates(): array
    {
        return array_values(ProjectUpdate::query()
            ->published()
            ->whereHas('project', fn ($query) => $query->published())
            ->with('project:id,name,slug')
            ->latest('published_at')
            ->limit(self::RECENT_UPDATES)
            ->get()
            ->map(fn (ProjectUpdate $update): array => [
                'id' => $update->id,
                'projectName' => $update->project->name,
                'title' => $update->localized('title'),
                'body' => $update->localized('body'),
                'kind' => $update->kind->value,
                'publishedAt' => $update->published_at?->toIso8601String(),
            ])
            ->all());
    }
}
