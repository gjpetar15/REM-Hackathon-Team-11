import type { FigureType } from '@/components/shared/figure-label';

export type AnalyticsCategory = {
    id: number;
    slug: string;
    icon: string | null;
    name: string;
    historicalReturnPct: number | null;
    returnPeriodLabel: string | null;
    figureType: FigureType;
    selected: boolean;
};

/** Weighted return of the investor's allocations (task 18). */
export type AnalyticsPortfolio = {
    weightedReturnPct: number | null;
    returnFigureType: FigureType;
};

export type AnalyticsProps = {
    categories: AnalyticsCategory[];
    /** null until the investor has allocated money. */
    portfolio: AnalyticsPortfolio | null;
};
