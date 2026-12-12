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

export type AnalyticsPlan = {
    weightedReturnPct: number | null;
    returnFigureType: FigureType;
};

export type AnalyticsProps = {
    categories: AnalyticsCategory[];
    plan: AnalyticsPlan | null;
};
