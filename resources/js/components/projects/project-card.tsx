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
        <article className="overflow-hidden rounded-lg border border-line bg-card shadow-sm">
            <div className="relative aspect-video overflow-hidden bg-ivory-200">
                {project.cover_image_url && !imageFailed ? (
                    <img
                        src={project.cover_image_url}
                        alt={project.name}
                        width={1200}
                        height={675}
                        loading="lazy"
                        decoding="async"
                        sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                        className="size-full object-cover"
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
                <span className="absolute top-3 left-3 max-w-[75%] truncate rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-navy-900 shadow-sm">
                    {project.category}
                </span>
            </div>

            <div className="grid gap-4 p-4">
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

                <div className="flex items-center justify-between gap-3 rounded-md bg-ivory-100 p-3">
                    <span className="text-ink-600 text-sm">
                        {t(completed ? 'Realized return' : 'Target return')}
                    </span>
                    <span className="flex items-center gap-2">
                        <strong className="text-lg text-navy-900 tabular-nums">
                            {formatPercent(project.return_pct)}
                        </strong>
                        <FigureLabel type={project.return_type} />
                    </span>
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
                        'w-full',
                    )}
                    aria-label={`${t('Project details')}: ${project.name}`}
                >
                    {t('Project details')}
                </Link>
            </div>
        </article>
    );
}
