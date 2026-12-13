import type { FigureType } from '@/components/shared/figure-label';
import type { ProjectCardData } from '@/components/projects/project-card';
import type { Balance } from '@/types/investments';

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

/** The investor's allocated money per category (InvestorPortfolio, task 18). */
export type DashboardPortfolio = {
    categories: DashboardAllocation[];
    /** null when a category has no historical return. */
    weightedReturnPct: number | null;
    returnFigureType: FigureType;
    projectCount: number;
};

export type DashboardProjects = {
    activeCount: number;
    completedCount: number;
    profitEur: number;
    profitFigureType: FigureType;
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
    balance: Balance;
    /** null until the investor has allocated money. */
    portfolio: DashboardPortfolio | null;
    projects: DashboardProjects;
    activeProjects: ProjectCardData[];
    recentUpdates: DashboardUpdate[];
};
