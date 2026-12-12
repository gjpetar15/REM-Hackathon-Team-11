import { Link } from '@inertiajs/react';
import { Building2, MapPin } from 'lucide-react';
import { SectionCard } from '@/components/dashboard/section-card';
import { FigureLabel } from '@/components/shared/figure-label';
import { ProgressBar } from '@/components/shared/progress-bar';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { index as projects } from '@/routes/projects';
import type { DashboardProject } from '@/types/dashboard';

function ProjectCard({ project }: { project: DashboardProject }) {
    const { t } = useTranslation();
    const { formatEUR, formatPercent } = useFormat();

    return (
        <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-card">
            <div className="relative aspect-[16/10] bg-ivory-200">
                {project.coverImageUrl ? (
                    <img
                        src={project.coverImageUrl}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover"
                    />
                ) : (
                    <Building2
                        aria-hidden
                        className="absolute inset-0 m-auto size-10 text-ink-400"
                    />
                )}
                <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-card/95 px-2.5 py-1 text-xs font-medium text-navy-900">
                    <span
                        aria-hidden
                        className="size-1.5 rounded-full bg-champagne-500"
                    />
                    {t('Active')}
                </span>
            </div>

            <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    {project.categoryName && (
                        <span className="max-w-full truncate rounded-full bg-ivory-100 px-2.5 py-1 text-xs text-ink-700">
                            {project.categoryName}
                        </span>
                    )}
                    {project.targetReturnPct !== null && (
                        <span className="flex items-center gap-1.5">
                            <FigureLabel type="target" />
                            <span className="text-sm font-semibold text-emerald-700 tabular-nums">
                                {formatPercent(project.targetReturnPct)}
                            </span>
                        </span>
                    )}
                </div>

                <div>
                    <h3 className="font-semibold text-navy-900">
                        {project.name}
                    </h3>
                    {project.location && (
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-500">
                            <MapPin aria-hidden className="size-3.5" />
                            {project.location}
                        </p>
                    )}
                </div>

                <dl className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                        <dt className="text-ink-500">{t('Investment')}</dt>
                        <dd className="text-sm font-semibold text-navy-900 tabular-nums">
                            {formatEUR(project.investedAmountEur)}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-ink-500">{t('Target value')}</dt>
                        <dd className="text-sm font-semibold text-navy-900 tabular-nums">
                            {formatEUR(project.targetValueEur)}
                        </dd>
                    </div>
                </dl>
                <FigureLabel type={project.figureType} className="self-start" />

                <ProgressBar
                    value={project.progressPct}
                    label={t('Project progress')}
                    className="mt-auto text-xs"
                />
            </div>
        </article>
    );
}

/** Three active projects with "All projects" (desktop design). */
export function ActiveProjects({
    projects: items,
}: {
    projects: DashboardProject[];
}) {
    const { t } = useTranslation();

    if (items.length === 0) {
        return null;
    }

    return (
        <SectionCard
            id="active-projects-heading"
            title={t('Active projects')}
            link={{ label: t('All projects'), href: projects() }}
            bare
        >
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {items.map((project) => (
                    <Link
                        key={project.id}
                        href={projects()}
                        aria-label={project.name}
                        className="flex rounded-2xl transition-shadow hover:shadow-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                        <ProjectCard project={project} />
                    </Link>
                ))}
            </div>
        </SectionCard>
    );
}
