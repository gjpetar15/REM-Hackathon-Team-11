import type { FigureType } from '@/components/shared/figure-label';
import type { PlanStatus } from '@/components/shared/plan-status-chip';
import type { Allocation } from '@/lib/portfolio';

/** A category as sent by InvestmentPlanController::show. */
export type InvestmentCategory = {
    id: number;
    slug: string;
    name: string;
    description: string | null;
    icon: string | null;
    historicalReturnPct: number | null;
    returnPeriodLabel: string | null;
    returnFigureType: FigureType;
};

/** The signed-in investor's plan (never another investor's). */
export type InvestmentPlanData = {
    status: PlanStatus;
    totalCapitalEur: number;
    submittedAt: string | null;
    reviewedAt: string | null;
    allocations: Allocation[];
};

/** Colours for the stacked allocation bar, in category order. */
export const CATEGORY_COLORS = [
    'bg-navy-900',
    'bg-champagne-500',
    'bg-emerald-600',
    'bg-champagne-300',
    'bg-navy-600',
    'bg-emerald-300',
];
