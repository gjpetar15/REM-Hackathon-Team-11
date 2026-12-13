import { Link } from '@inertiajs/react';
import { Building2, MapPin } from 'lucide-react';
import { useState } from 'react';
import { FigureLabel } from '@/components/shared/figure-label';
import { ProgressBar } from '@/components/shared/progress-bar';
import { buttonVariants } from '@/components/ui/button';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { show as projectShow } from '@/routes/projects';

export type ProjectCardData = {
    slug: string;
    name: string;
    location: string | null;
    category: string;
    cover_image_url: string | null;
    status: 'active' | 'completed';
    invested_amount_eur: string;
    target_value_eur: string | null;
    return_pct: string | null;
    return_type: 'actual' | 'target';
    stage_label:
        | 'Renting'
        | 'Furnishing'
        | 'Construction'
        | 'In progress'
        | null;
    progress_pct: number;
};

type Props = {
    project: ProjectCardData;
};

export function ProjectCard({ project }: Props) {
    const { t } = useTranslation();
    const { formatEUR, formatPercent } = useFormat();
    const [imageFailed, setImageFailed] = useState(false);
    const completed = project.status === 'completed';

    return (
        <article className="group overflow-hidden rounded-2xl border border-line bg-card shadow-sm transition-[translate,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-lg hover:shadow-navy-900/10 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
            <div className="relative aspect-[1.9] overflow-hidden bg-ivory-200">
                {project.cover_image_url && !imageFailed ? (
                    <img
                        src={project.cover_image_url}
                        alt={project.name}
                        width={1200}
                        height={675}
                        loading="lazy"
                        decoding="async"
                        sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                        className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                        onError={() => setImageFailed(true)}
                    />
                ) : (
                    <div
                        aria-hidden
                        className="to-ivory-300 flex size-full items-center justify-center bg-gradient-to-br from-ivory-100 text-champagne-700"
                    >
                        <Building2 className="size-12" />
                    </div>
                )}
                <span className="absolute top-3 left-3 inline-flex max-w-[90%] items-center gap-2 truncate rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-navy-900 shadow-sm">
                    <span
                        aria-hidden
                        className={cn(
                            'size-1.5 shrink-0 rounded-full',
                            completed ? 'bg-ink-400' : 'bg-emerald-600',
                        )}
                    />
                    {completed ? (
                        t('Completed')
                    ) : (
                        <>
                            {t('Active')} ·{' '}
                            {t(project.stage_label ?? 'In progress')}
                        </>
                    )}
                </span>
            </div>

            {/* grid-cols-1 = minmax(0, 1fr): the column may never grow wider
                than the card. A plain "grid" sizes its column to the widest
                content, and the browser measures the truncated category at
                its full length, so long names pushed the figures, the
                progress value and the button out of view. */}
            <div className="grid grid-cols-1 gap-3 p-4">
                <div className="flex items-center justify-between gap-2">
                    <span
                        title={project.category}
                        className="min-w-0 truncate rounded-full bg-ivory-100 px-3 py-1 text-xs font-medium text-ink-700"
                    >
                        {project.category}
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5">
                        <FigureLabel
                            type={project.return_type}
                            className="px-2 py-0.5 text-[0.625rem]"
                        />
                        <strong className="text-sm font-semibold text-emerald-700 tabular-nums">
                            {formatPercent(project.return_pct)}
                        </strong>
                    </span>
                </div>

                <div className="grid gap-1">
                    <h2 className="font-display text-xl text-navy-900">
                        {project.name}
                    </h2>
                    {project.location && (
                        <p className="flex items-center gap-1.5 text-sm text-ink-500">
                            <MapPin aria-hidden className="size-4 shrink-0" />
                            <span>{project.location}</span>
                        </p>
                    )}
                </div>

                <dl className="grid grid-cols-2 gap-3">
                    <div className="grid gap-1">
                        <dt className="text-xs text-ink-500">
                            {t('Invested amount')}
                        </dt>
                        <dd className="font-semibold text-navy-900 tabular-nums">
                            {formatEUR(project.invested_amount_eur)}
                        </dd>
                    </div>
                    <div className="grid gap-1">
                        <dt className="text-xs text-ink-500">
                            {t('Target value')}
                        </dt>
                        <dd className="font-semibold text-navy-900 tabular-nums">
                            {formatEUR(project.target_value_eur)}
                        </dd>
                    </div>
                </dl>

                <ProgressBar
                    value={project.progress_pct}
                    label={t('Progress')}
                />

                <Link
                    href={projectShow(project.slug)}
                    className={cn(
                        buttonVariants({ variant: 'outline' }),
                        'h-11 w-full rounded-full border-champagne-300 text-navy-900',
                    )}
                    aria-label={`${t('Project details')}: ${project.name}`}
                >
                    {t('Project details')}
                </Link>
            </div>
        </article>
    );
}
