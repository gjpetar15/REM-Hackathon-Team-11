import { Flag, KeyRound, Newspaper, TrendingUp } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { ProjectUpdateItem } from './detail-types';

const icons: Record<ProjectUpdateItem['kind'], LucideIcon> = {
    progress: TrendingUp,
    milestone: Flag,
    sold: KeyRound,
    news: Newspaper,
};

/**
 * Published project updates, newest first (Figma 06 "Project news").
 */
export function UpdatesTimeline({
    updates,
    className,
}: {
    updates: ProjectUpdateItem[];
    className?: string;
}) {
    const { t } = useTranslation();
    const { formatDate } = useFormat();

    return (
        <section
            aria-labelledby="updates-heading"
            className={cn('grid gap-3', className)}
        >
            <h2
                id="updates-heading"
                className="font-display text-xl text-navy-900"
            >
                {t('Project news')}
            </h2>

            {updates.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-line-strong bg-card p-5 text-sm text-ink-500">
                    {t('No updates for this project yet.')}
                </p>
            ) : (
                <ol className="divide-y divide-line rounded-2xl border border-line bg-card">
                    {updates.map((update) => {
                        const Icon = icons[update.kind];

                        return (
                            <li key={update.id} className="flex gap-3 p-4">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ivory-100 text-champagne-700">
                                    <Icon aria-hidden className="size-5" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                                        <p className="font-medium text-ink-900">
                                            {update.title}
                                        </p>
                                        <time
                                            dateTime={
                                                update.published_at ?? undefined
                                            }
                                            className="text-xs text-ink-500 tabular-nums"
                                        >
                                            {formatDate(
                                                update.published_at,
                                                'short',
                                            )}
                                        </time>
                                    </div>
                                    {update.body && (
                                        <p className="mt-1 text-sm text-ink-500">
                                            {update.body}
                                        </p>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ol>
            )}
        </section>
    );
}
