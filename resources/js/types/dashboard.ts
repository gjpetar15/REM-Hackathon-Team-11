import type { FigureType } from '@/components/shared/figure-label';
import type { PlanStatus } from '@/components/shared/plan-status-chip';

/** Props of pages/dashboard.tsx, as built by DashboardController. */

export type DashboardAllocation = {
    categoryId: number;
    slug: string;
    /** Icon name stored on the category (admin), else null. */
    icon: string | null;
    name: string;
    percent: number;
    amountEur: number;
    historicalReturnPct: number | null;
    figureType: FigureType;
};

export type DashboardPlan = {
    status: PlanStatus;
    totalCapitalEur: number;
    /** null when a category has no historical return or nothing is selected. */
    weightedReturnPct: number | null;
    returnFigureType: FigureType;
    allocations: DashboardAllocation[];
};

export type DashboardProjects = {
    activeCount: number;
    completedCount: number;
    profitEur: number;
    profitFigureType: FigureType;
};

export type DashboardProject = {
    id: number;
    slug: string;
    name: string;
    location: string | null;
    categoryName: string | null;
    coverImageUrl: string | null;
    investedAmountEur: number;
    targetValueEur: number | null;
    targetReturnPct: number | null;
    progressPct: number;
    figureType: FigureType;
};

export type DashboardUpdate = {
    id: number;
    projectName: string;
    title: string | null;
    body: string | null;
    kind: 'progress' | 'milestone' | 'sold' | 'news';
    publishedAt: string | null;
};

export type DashboardProps = {
    plan: DashboardPlan | null;
    projects: DashboardProjects;
    activeProjects: DashboardProject[];
    recentUpdates: DashboardUpdate[];
};
