<?php

namespace App\Domain\Portfolio;

use App\Enums\AllocationStatus;
use App\Enums\FigureType;
use App\Models\Allocation;
use App\Models\Category;
use App\Models\User;
use InvalidArgumentException;

/**
 * The investor's allocated money per category (task 18), for the Dashboard
 * and Analytics: confirmed and pending allocations grouped by the category
 * of their project, each category's share of the allocated total, and the
 * weighted historical return of that mix (PortfolioCalculator, task 07).
 */
final class InvestorPortfolio
{
    /** The category columns the portfolio needs, read through the join. */
    private const CATEGORY_COLUMNS = ['id', 'slug', 'icon', 'name_mk', 'name_en', 'historical_return_pct', 'return_figure_type', 'sort_order'];

    /**
     * Null when nothing is allocated yet.
     *
     * @return array{
     *     categories: list<array{categoryId: int, slug: string, icon: string|null, name: string|null, percent: float, amountEur: float, historicalReturnPct: float|null, figureType: string}>,
     *     weightedReturnPct: float|null,
     *     returnFigureType: string,
     *     projectCount: int,
     * }|null
     */
    public static function for(User $investor): ?array
    {
        // One query: allocations joined with their project and its category
        // (each round trip to the remote database is expensive).
        $rows = Allocation::query()
            ->join('projects', 'projects.id', '=', 'allocations.project_id')
            ->join('categories', 'categories.id', '=', 'projects.category_id')
            ->where('allocations.investor_id', $investor->id)
            ->whereIn('allocations.status', AllocationStatus::committed())
            ->get([
                'allocations.amount_eur',
                'allocations.project_id',
                'projects.category_id',
                ...array_map(fn (string $column): string => "categories.{$column} as category_{$column}", self::CATEGORY_COLUMNS),
            ]);

        if ($rows->isEmpty()) {
            return null;
        }

        // The joined columns become Category models, so casts and localized() work.
        $categories = $rows
            ->unique('category_id')
            ->mapWithKeys(fn (Allocation $row): array => [
                (int) $row->getAttribute('category_id') => (new Category)->newFromBuilder(array_combine(
                    self::CATEGORY_COLUMNS,
                    array_map(fn (string $column): mixed => $row->getAttribute("category_{$column}"), self::CATEGORY_COLUMNS),
                )),
            ]);

        $totalCents = $rows->sum(fn (Allocation $row): int => Money::toCents($row->amount_eur));

        $groups = $rows
            ->groupBy(fn (Allocation $row): int => (int) $row->getAttribute('category_id'))
            ->map(fn ($group, int $categoryId): array => [
                'category' => $categories[$categoryId],
                'cents' => $group->sum(fn (Allocation $row): int => Money::toCents($row->amount_eur)),
            ])
            ->sortBy(fn (array $row): array => [$row['category']->sort_order, $row['category']->id])
            ->values();

        $categories = array_values($groups->map(fn (array $row): array => [
            'categoryId' => $row['category']->id,
            'slug' => $row['category']->slug,
            'icon' => $row['category']->icon,
            'name' => $row['category']->localized('name'),
            'percent' => $totalCents > 0 ? round($row['cents'] / $totalCents * 100, 2) : 0.0,
            'amountEur' => Money::toEur($row['cents']),
            'historicalReturnPct' => $row['category']->historical_return_pct === null ? null : (float) $row['category']->historical_return_pct,
            'figureType' => $row['category']->return_figure_type->value,
        ])->all());

        return [
            'categories' => $categories,
            'weightedReturnPct' => self::weightedReturn($categories),
            'returnFigureType' => $groups->contains(fn (array $row): bool => $row['category']->return_figure_type === FigureType::Simulated)
                ? FigureType::Simulated->value
                : FigureType::Historical->value,
            'projectCount' => $rows->pluck('project_id')->unique()->count(),
        ];
    }

    /**
     * @param  list<array{categoryId: int, percent: float, historicalReturnPct: float|null}>  $categories
     */
    private static function weightedReturn(array $categories): ?float
    {
        try {
            return PortfolioCalculator::weightedReturn(
                array_map(fn (array $row): array => ['categoryId' => $row['categoryId'], 'percent' => $row['percent']], $categories),
                array_map(fn (array $row): array => ['categoryId' => $row['categoryId'], 'historicalReturnPct' => $row['historicalReturnPct']], $categories),
            );
        } catch (InvalidArgumentException) {
            return null;
        }
    }
}
