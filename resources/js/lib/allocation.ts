import { MAX_CAPITAL_EUR } from '@/lib/portfolio';
import type { Allocation } from '@/lib/portfolio';

/**
 * Pure helpers behind the My Investments form (task 08). The maths itself
 * (totals, amounts, 100% rule) lives in lib/portfolio.ts (task 07).
 */

/** Share a category gets when it is ticked. */
export const DEFAULT_SHARE = 10;

/** The slider moves in steps of 5%; the number field accepts any whole %. */
export const SLIDER_STEP = 5;

/**
 * What the investor typed in the capital field → whole euros, capped at the
 * supported maximum. Separators and other characters are ignored, so
 * "200.000" and "200,000" both mean 200000. Empty → null.
 */
export function parseCapital(input: string): number | null {
    const digits = input.replace(/\D/g, '');

    if (digits === '') {
        return null;
    }

    return Math.min(Number(digits), MAX_CAPITAL_EUR);
}

/** A share between 0 and 100, in whole percent. */
export function clampPercent(value: number): number {
    if (!Number.isFinite(value)) {
        return 0;
    }

    return Math.min(100, Math.max(0, Math.round(value)));
}

export function isSelected(
    allocations: Allocation[],
    categoryId: Allocation['categoryId'],
): boolean {
    return allocations.some(
        (allocation) => allocation.categoryId === categoryId,
    );
}

/** Ticking adds the category with the default share; unticking removes it. */
export function toggleCategory(
    allocations: Allocation[],
    categoryId: Allocation['categoryId'],
    selected: boolean,
): Allocation[] {
    const others = allocations.filter(
        (allocation) => allocation.categoryId !== categoryId,
    );

    return selected
        ? [...others, { categoryId, percent: DEFAULT_SHARE }]
        : others;
}

export function setPercent(
    allocations: Allocation[],
    categoryId: Allocation['categoryId'],
    percent: number,
): Allocation[] {
    return allocations.map((allocation) =>
        allocation.categoryId === categoryId
            ? { ...allocation, percent: clampPercent(percent) }
            : allocation,
    );
}

/** A ticked category at 0% is not part of the plan. */
export function plannedAllocations(allocations: Allocation[]): Allocation[] {
    return allocations.filter((allocation) => allocation.percent > 0);
}

/**
 * Runs one of the portfolio functions (they throw on out-of-range input) and
 * falls back instead of breaking the page.
 */
export function safely<T>(compute: () => T, fallback: T): T {
    try {
        return compute();
    } catch {
        return fallback;
    }
}
