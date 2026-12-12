export type CategoryId = number | string;

export type Allocation = {
    categoryId: CategoryId;
    percent: number;
};

export type CategoryReturn = {
    categoryId: CategoryId;
    historicalReturnPct: number | null;
};

export type PortfolioProject = {
    status: 'active' | 'completed';
    investedAmountEur: number;
    targetValueEur: number | null;
};

export type AllocationStatus = {
    state: 'under' | 'exact' | 'over';
    diff: number;
};

export type ProjectsSummary = {
    activeCount: number;
    completedCount: number;
    profitEur: number;
    simulated: true;
};

export const MAX_CAPITAL_EUR = 100_000_000;

function percentageBasisPoints(percent: number): number {
    if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
        throw new RangeError('Percentages must be between 0 and 100.');
    }

    const basisPoints = Math.round(percent * 100);
    if (Math.abs(percent * 100 - basisPoints) > 1e-7) {
        throw new RangeError(
            'Percentages may have at most two decimal places.',
        );
    }

    return basisPoints;
}

function totalBasisPoints(total: number): number {
    if (!Number.isFinite(total) || total < 0) {
        throw new RangeError(
            'Allocation total must be a finite non-negative number.',
        );
    }

    const basisPoints = Math.round(total * 100);
    if (Math.abs(total * 100 - basisPoints) > 1e-7) {
        throw new RangeError(
            'Allocation totals may have at most two decimal places.',
        );
    }

    return basisPoints;
}

function moneyInCents(amount: number): number {
    if (!Number.isFinite(amount)) {
        throw new RangeError('Amounts must be finite numbers.');
    }

    const cents = Math.round(amount * 100);
    if (!Number.isSafeInteger(cents)) {
        throw new RangeError('Amount is outside the supported range.');
    }

    return cents;
}

function capitalInCents(capital: number): number {
    if (!Number.isFinite(capital) || capital < 0 || capital > MAX_CAPITAL_EUR) {
        throw new RangeError(
            `Capital must be between 0 and ${MAX_CAPITAL_EUR} EUR.`,
        );
    }

    return moneyInCents(capital);
}

function eurosFromCents(cents: number): number {
    return cents / 100;
}

export function allocationAmounts(
    capital: number,
    allocations: Allocation[],
): { categoryId: CategoryId; percent: number; amountEur: number }[] {
    const capitalCents = capitalInCents(capital);

    return allocations.map(({ categoryId, percent }) => {
        const basisPoints = percentageBasisPoints(percent);
        const amountCents = Math.round((capitalCents * basisPoints) / 10_000);

        return {
            categoryId,
            percent: basisPoints / 100,
            amountEur: eurosFromCents(amountCents),
        };
    });
}

export function allocationTotal(allocations: Allocation[]): number {
    const totalBasisPoints = allocations.reduce(
        (total, { percent }) => total + percentageBasisPoints(percent),
        0,
    );

    return totalBasisPoints / 100;
}

export function allocationStatus(total: number): AllocationStatus {
    const basisPoints = totalBasisPoints(total);
    const difference = basisPoints - 10_000;

    if (difference < 0) {
        return { state: 'under', diff: -difference / 100 };
    }

    if (difference > 0) {
        return { state: 'over', diff: difference / 100 };
    }

    return { state: 'exact', diff: 0 };
}

export function canConfirm(
    capital: number,
    allocations: Allocation[],
): boolean {
    capitalInCents(capital);

    return (
        capital > 0 &&
        allocations.length > 0 &&
        allocationStatus(allocationTotal(allocations)).state === 'exact'
    );
}

/**
 * Returns a weighted historical rate, which callers must present as simulated.
 */
export function weightedReturn(
    allocations: Allocation[],
    categories: CategoryReturn[],
): number {
    const categoriesById = new Map(
        categories.map((category) => [String(category.categoryId), category]),
    );

    const weightedPercent = allocations.reduce((total, allocation) => {
        const basisPoints = percentageBasisPoints(allocation.percent);
        const category = categoriesById.get(String(allocation.categoryId));

        if (
            !category ||
            category.historicalReturnPct === null ||
            !Number.isFinite(category.historicalReturnPct)
        ) {
            throw new RangeError(
                `A historical return is required for category ${allocation.categoryId}.`,
            );
        }

        return total + (basisPoints / 10_000) * category.historicalReturnPct;
    }, 0);

    return Math.round((weightedPercent + Number.EPSILON) * 100) / 100;
}

/**
 * Target profit is illustrative and omitted for projects without a target.
 */
export function projectsSummary(projects: PortfolioProject[]): ProjectsSummary {
    let activeCount = 0;
    let completedCount = 0;
    let profitCents = 0;

    for (const project of projects) {
        const investedCents = moneyInCents(project.investedAmountEur);

        if (project.status === 'active') {
            activeCount += 1;
        } else if (project.status === 'completed') {
            completedCount += 1;
        } else {
            throw new RangeError('Project status must be active or completed.');
        }

        if (project.targetValueEur !== null) {
            profitCents += moneyInCents(project.targetValueEur) - investedCents;
        }
    }

    return {
        activeCount,
        completedCount,
        profitEur: eurosFromCents(profitCents),
        simulated: true,
    };
}
