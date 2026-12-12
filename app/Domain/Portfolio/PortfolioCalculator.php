<?php

namespace App\Domain\Portfolio;

use InvalidArgumentException;

/**
 * Framework-independent portfolio calculations.
 *
 * @phpstan-type Allocation array{categoryId: int|string, percent: int|float|string}
 */
final class PortfolioCalculator
{
    public const int MAX_CAPITAL_EUR = 100_000_000;

    /**
     * @param  list<Allocation>  $allocations
     * @return list<array{categoryId: int|string, percent: float, amountEur: float}>
     */
    public static function allocationAmounts(int|float|string $capital, array $allocations): array
    {
        $capitalCents = self::capitalInCents($capital);

        return array_map(static function (array $allocation) use ($capitalCents): array {
            $basisPoints = self::percentageBasisPoints($allocation['percent']);
            $amountCents = (int) round($capitalCents * $basisPoints / 10_000, 0, PHP_ROUND_HALF_UP);

            return [
                'categoryId' => $allocation['categoryId'],
                'percent' => $basisPoints / 100,
                'amountEur' => (float) ($amountCents / 100),
            ];
        }, $allocations);
    }

    /**
     * @param  list<Allocation>  $allocations
     */
    public static function allocationTotal(array $allocations): float
    {
        $totalBasisPoints = array_reduce(
            $allocations,
            static fn (int $total, array $allocation): int => $total + self::percentageBasisPoints($allocation['percent']),
            0,
        );

        return $totalBasisPoints / 100;
    }

    /**
     * @return array{state: 'under'|'exact'|'over', diff: float}
     */
    public static function allocationStatus(float|int $total): array
    {
        $basisPoints = self::totalBasisPoints($total);
        $difference = $basisPoints - 10_000;

        if ($difference < 0) {
            return ['state' => 'under', 'diff' => -$difference / 100];
        }

        if ($difference > 0) {
            return ['state' => 'over', 'diff' => $difference / 100];
        }

        return ['state' => 'exact', 'diff' => 0.0];
    }

    /**
     * @param  list<Allocation>  $allocations
     */
    public static function canConfirm(int|float|string $capital, array $allocations): bool
    {
        $capitalValue = self::capitalValue($capital);

        return $capitalValue > 0
            && $allocations !== []
            && self::allocationStatus(self::allocationTotal($allocations))['state'] === 'exact';
    }

    /**
     * Historical returns are illustrative and must be presented as simulated.
     *
     * @param  list<Allocation>  $allocations
     * @param  list<array{categoryId: int|string, historicalReturnPct: int|float|string|null}>  $categories
     */
    public static function weightedReturn(array $allocations, array $categories): float
    {
        $categoriesById = [];
        foreach ($categories as $category) {
            $categoriesById[(string) $category['categoryId']] = $category;
        }

        $weightedPercent = 0.0;
        foreach ($allocations as $allocation) {
            $basisPoints = self::percentageBasisPoints($allocation['percent']);
            $category = $categoriesById[(string) $allocation['categoryId']] ?? null;
            $historicalReturn = $category['historicalReturnPct'] ?? null;

            if ($historicalReturn === null || ! is_numeric($historicalReturn) || ! is_finite((float) $historicalReturn)) {
                throw new InvalidArgumentException(
                    "A historical return is required for category {$allocation['categoryId']}.",
                );
            }

            $weightedPercent += $basisPoints / 10_000 * (float) $historicalReturn;
        }

        return round($weightedPercent, 2, PHP_ROUND_HALF_UP);
    }

    /**
     * @param  list<array{status: 'active'|'completed', investedAmountEur: int|float|string, targetValueEur: int|float|string|null}>  $projects
     * @return array{activeCount: int, completedCount: int, profitEur: float, simulated: true}
     */
    public static function projectsSummary(array $projects): array
    {
        $activeCount = 0;
        $completedCount = 0;
        $profitCents = 0;

        foreach ($projects as $project) {
            $investedCents = self::moneyInCents($project['investedAmountEur']);

            if ($project['status'] === 'active') {
                $activeCount++;
            } elseif ($project['status'] === 'completed') {
                $completedCount++;
            } else {
                throw new InvalidArgumentException('Project status must be active or completed.');
            }

            if ($project['targetValueEur'] !== null) {
                $profitCents += self::moneyInCents($project['targetValueEur']) - $investedCents;
            }
        }

        return [
            'activeCount' => $activeCount,
            'completedCount' => $completedCount,
            'profitEur' => (float) ($profitCents / 100),
            'simulated' => true,
        ];
    }

    private static function capitalValue(int|float|string $capital): float
    {
        if (! is_numeric($capital) || ! is_finite((float) $capital)) {
            throw new InvalidArgumentException('Capital must be numeric.');
        }

        $value = (float) $capital;
        if ($value < 0 || $value > self::MAX_CAPITAL_EUR) {
            throw new InvalidArgumentException('Capital is outside the supported range.');
        }

        return $value;
    }

    private static function capitalInCents(int|float|string $capital): int
    {
        self::capitalValue($capital);

        return self::moneyInCents($capital);
    }

    private static function moneyInCents(int|float|string $amount): int
    {
        if (! is_numeric($amount) || ! is_finite((float) $amount)) {
            throw new InvalidArgumentException('Amounts must be numeric.');
        }

        $cents = round((float) $amount * 100, 0, PHP_ROUND_HALF_UP);
        if (! is_finite($cents) || $cents > PHP_INT_MAX || $cents < PHP_INT_MIN) {
            throw new InvalidArgumentException('Amount is outside the supported range.');
        }

        return (int) $cents;
    }

    private static function percentageBasisPoints(int|float|string $percent): int
    {
        if (! is_numeric($percent) || ! is_finite((float) $percent)) {
            throw new InvalidArgumentException('Percentages must be numeric.');
        }

        $value = (float) $percent;
        if ($value < 0 || $value > 100) {
            throw new InvalidArgumentException('Percentages must be between 0 and 100.');
        }

        $basisPoints = (int) round($value * 100, 0, PHP_ROUND_HALF_UP);
        if (abs($value * 100 - $basisPoints) > 0.0000001) {
            throw new InvalidArgumentException('Percentages may have at most two decimal places.');
        }

        return $basisPoints;
    }

    private static function totalBasisPoints(int|float $total): int
    {
        if (! is_finite((float) $total) || $total < 0) {
            throw new InvalidArgumentException('Allocation total must be a finite non-negative number.');
        }

        $basisPoints = (int) round($total * 100, 0, PHP_ROUND_HALF_UP);
        if (abs($total * 100 - $basisPoints) > 0.0000001) {
            throw new InvalidArgumentException('Allocation totals may have at most two decimal places.');
        }

        return $basisPoints;
    }
}
