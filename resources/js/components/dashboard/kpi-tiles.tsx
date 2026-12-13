import { CheckCircle2, ClipboardList, Layers, TrendingUp } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { FigureLabel } from '@/components/shared/figure-label';
import type { FigureType } from '@/components/shared/figure-label';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import type { DashboardProjects } from '@/types/dashboard';

function Tile({
    icon: Icon,
    label,
    value,
    figureType,
}: {
    icon: LucideIcon;
    label: string;
    value: string;
    figureType?: FigureType;
}) {
    return (
        <div className="flex flex-col gap-2 rounded-2xl border border-line bg-card p-4">
            <div className="flex items-start justify-between gap-2">
                <span className="flex size-9 items-center justify-center rounded-lg bg-ivory-100 text-champagne-700">
                    <Icon aria-hidden className="size-[1.125rem]" />
                </span>
                {figureType && <FigureLabel type={figureType} />}
            </div>
            <dt className="text-xs text-ink-500">{label}</dt>
            <dd className="text-2xl font-semibold text-navy-900 tabular-nums">
                {value}
            </dd>
        </div>
    );
}

/**
 * Active projects, completed projects, the investor's own projects and project
 * profit (simulated, definition from task 07).
 */
export function KpiTiles({
    projects,
    myProjects,
}: {
    projects: DashboardProjects;
    /** Projects the investor has money in (confirmed or pending). */
    myProjects: number;
}) {
    const { t } = useTranslation();
    const { formatEUR, formatNumber } = useFormat();

    return (
        <dl className="grid grid-cols-2 gap-3 md:gap-4">
            <Tile
                icon={ClipboardList}
                label={t('Active projects')}
                value={formatNumber(projects.activeCount)}
            />
            <Tile
                icon={CheckCircle2}
                label={t('Completed projects')}
                value={formatNumber(projects.completedCount)}
            />
            <Tile
                icon={Layers}
                label={t('My projects')}
                value={formatNumber(myProjects)}
            />
            <Tile
                icon={TrendingUp}
                label={t('Project profit')}
                value={formatEUR(projects.profitEur)}
                figureType={projects.profitFigureType}
            />
        </dl>
    );
}
