<?php

namespace App\Http\Controllers;

use App\Domain\Portfolio\InvestorPortfolio;
use App\Models\Category;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Category-level historical performance, the categories the investor has
 * money in, and the weighted return of their allocations (task 18).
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

        $portfolio = InvestorPortfolio::for($user);
        $selected = array_column($portfolio['categories'] ?? [], 'categoryId');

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
                'selected' => in_array($category->id, $selected, true),
            ])->values(),
            'portfolio' => $portfolio === null ? null : [
                'weightedReturnPct' => $portfolio['weightedReturnPct'],
                'returnFigureType' => $portfolio['returnFigureType'],
            ],
        ]);
    }
}
