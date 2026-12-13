import { SectionCard } from '@/components/dashboard/section-card';
import { CategoryIcon } from '@/components/shared/category-icon';
import { FigureLabel } from '@/components/shared/figure-label';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { growRef } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { index as analytics } from '@/routes/analytics';
import type { DashboardAllocation } from '@/types/dashboard';

/**
 * "Return by category": the investor's selected categories with their
 * historical return and a bar (scaled to the highest return shown).
 */
export function CategoryReturns({
    allocations,
}: {
    allocations: DashboardAllocation[];
}) {
    const { t } = useTranslation();
    const { formatPercent } = useFormat();
    // Same order as the plan (the categories' catalogue order).
    const rows = allocations;
    const highest = Math.max(
        ...rows.map((row) => Math.abs(row.historicalReturnPct ?? 0)),
        1,
    );
    // One label for the list: every row carries the same kind of figure.
    const figureType = rows.some((row) => row.figureType === 'simulated')
        ? 'simulated'
        : 'historical';

    return (
        <SectionCard
            id="category-returns-heading"
            title={t('Return by category')}
            titleAside={rows.length > 0 && <FigureLabel type={figureType} />}
            link={{ label: t('All analytics'), href: analytics() }}
        >
            {rows.length === 0 ? (
                <p className="text-sm text-ink-500">
                    {t('No categories selected yet.')}
                </p>
            ) : (
                <ul className="grid grid-cols-[minmax(0,1fr)] gap-4">
                    {rows.map((row) => {
                        const value = row.historicalReturnPct;

                        return (
                            <li
                                key={row.categoryId}
                                className="grid grid-cols-[minmax(0,1fr)] gap-2"
                            >
                                <div className="flex items-center gap-3 text-sm">
                                    <CategoryIcon
                                        icon={row.icon}
                                        slug={row.slug}
                                        className="size-4 shrink-0 text-ink-500"
                                    />
                                    <span className="min-w-0 flex-1 truncate text-ink-900">
                                        {row.name}
                                    </span>
                                    <span
                                        className={cn(
                                            'font-semibold tabular-nums',
                                            value === null
                                                ? 'text-ink-500'
                                                : value >= 0
                                                  ? 'text-emerald-700'
                                                  : 'text-danger-600',
                                        )}
                                    >
                                        {formatPercent(value)}
                                    </span>
                                </div>
                                <div className="h-1.5 overflow-hidden rounded-full bg-ivory-200">
                                    <div
                                        ref={growRef}
                                        className={cn(
                                            'h-full rounded-full',
                                            (value ?? 0) >= 0
                                                ? 'bg-emerald-600'
                                                : 'bg-danger-600',
                                        )}
                                        style={{
                                            width: `${(Math.abs(value ?? 0) / highest) * 100}%`,
                                        }}
                                    />
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </SectionCard>
    );
}
