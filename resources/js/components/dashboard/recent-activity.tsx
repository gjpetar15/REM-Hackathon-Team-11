import { CheckCircle2, Flag, Hammer, Newspaper } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { SectionCard } from '@/components/dashboard/section-card';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { index as projects } from '@/routes/projects';
import type { DashboardUpdate } from '@/types/dashboard';

const kindStyle: Record<
    DashboardUpdate['kind'],
    { icon: LucideIcon; className: string }
> = {
    sold: { icon: CheckCircle2, className: 'bg-emerald-100 text-emerald-700' },
    progress: {
        icon: Hammer,
        className: 'bg-champagne-100 text-champagne-700',
    },
    milestone: { icon: Flag, className: 'bg-navy-100 text-navy-800' },
    news: { icon: Newspaper, className: 'bg-ivory-200 text-ink-700' },
};

/** The latest project updates (Figma "Recent activity"). */
export function RecentActivity({ updates }: { updates: DashboardUpdate[] }) {
    const { t } = useTranslation();
    const { formatRelativeDate, formatDate } = useFormat();

    return (
        <SectionCard
            id="recent-activity-heading"
            title={t('Recent activity')}
            link={{ label: t('All'), href: projects() }}
        >
            {updates.length === 0 ? (
                <p className="text-sm text-ink-500">{t('No activity yet')}</p>
            ) : (
                <ul className="grid grid-cols-[minmax(0,1fr)] gap-4">
                    {updates.map((update) => {
                        const { icon: Icon, className } =
                            kindStyle[update.kind];

                        return (
                            <li key={update.id} className="flex gap-3">
                                <span
                                    aria-hidden
                                    className={cn(
                                        'flex size-9 shrink-0 items-center justify-center rounded-full',
                                        className,
                                    )}
                                >
                                    <Icon className="size-4" />
                                </span>
                                <div className="grid min-w-0 flex-1 gap-0.5">
                                    <p className="text-sm font-medium text-navy-900">
                                        {update.title ?? update.projectName}
                                    </p>
                                    {update.body && (
                                        <p className="text-xs text-ink-500">
                                            {update.body}
                                        </p>
                                    )}
                                </div>
                                {update.publishedAt && (
                                    <time
                                        dateTime={update.publishedAt}
                                        title={formatDate(update.publishedAt)}
                                        className="shrink-0 text-xs whitespace-nowrap text-ink-400"
                                    >
                                        {formatRelativeDate(update.publishedAt)}
                                    </time>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </SectionCard>
    );
}
