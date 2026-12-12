import type { ProjectCardData } from '@/components/projects/project-card';
import type { ProjectStage } from '@/components/projects/lifecycle';
import type { FigureType } from '@/components/shared/figure-label';

/** A project as sent by Projects\ShowController (task 11). */
export type ProjectDetail = ProjectCardData & {
    category_slug: string;
    figure_type: FigureType;
    target_return_pct: string | null;
    realized_return_pct: string | null;
    stage: ProjectStage | null;
    outcome: ProjectOutcome | null;
    started_on: string | null;
    completed_on: string | null;
    description: string | null;
    gallery_urls: string[];
    is_published: boolean;
};

export type ProjectOutcome = 'sold' | 'income_return' | 'realized';

export type ProjectUpdateItem = {
    id: number;
    kind: 'progress' | 'milestone' | 'sold' | 'news';
    title: string;
    body: string | null;
    published_at: string | null;
};

/** English source text for t(); the Macedonian is in lang/mk.json. */
export const OUTCOME_LABELS: Record<ProjectOutcome, string> = {
    sold: 'sold',
    income_return: 'income & return',
    realized: 'return realized',
};
