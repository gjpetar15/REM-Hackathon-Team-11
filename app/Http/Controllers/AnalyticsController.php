<?php

namespace App\Http\Controllers;

use App\Domain\Portfolio\PortfolioCalculator;
use App\Enums\FigureType;
use App\Models\Category;
use App\Models\PlanAllocation;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Inertia\Inertia;
use Inertia\Response;
use InvalidArgumentException;

/**
 * Category-level historical performance and the investor's saved allocation.
 */
class AnalyticsController extends Controller
{
    public function __invoke(#[CurrentUser] User $user): Response
    {
        $categories = Category::query()
            ->active()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $plan = $user->investmentPlan()->with('allocations.category')->first();
        $allocations = array_values($plan?->allocations->all() ?? []);

        return Inertia::render('analytics/index', [
            'categories' => $categories->map(fn (Category $category): array => [
                'id' => $category->id,
                'slug' => $category->slug,
                'icon' => $category->icon,
                'name' => $category->localized('name'),
                'historicalReturnPct' => $category->historical_return_pct === null
                    ? null
                    : (float) $category->historical_return_pct,
                'returnPeriodLabel' => $category->return_period_label,
                'figureType' => $category->return_figure_type->value,
                'selected' => in_array($category->id, array_map(
                    fn (PlanAllocation $allocation): int => $allocation->category_id,
                    $allocations,
                ), true),
            ])->values(),
            'plan' => $plan === null ? null : [
                'weightedReturnPct' => $this->weightedReturn($allocations),
                'returnFigureType' => $this->returnFigureType($allocations),
            ],
        ]);
    }

    /**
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
}
