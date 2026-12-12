import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { FigureLabel } from '@/components/shared/figure-label';
import type { FigureType } from '@/components/shared/figure-label';
import { cn } from '@/lib/utils';

type Props = {
    label: string;
    /** Already formatted, e.g. formatEUR(200000). */
    value: string;
    figureType?: FigureType;
    /** A change to show under the value, e.g. formatPercent(4.1). */
    change?: {
        value: string;
        /** true → emerald (positive performance), false → danger. */
        positive: boolean;
    };
    hint?: ReactNode;
    icon?: LucideIcon;
    className?: string;
};

/**
 * One key figure: capital, return, number of projects...
 *
 *   <StatTile
 *       label={t('home.totalCapital')}
 *       value={formatEUR(plan.total_capital_eur)}
 *       figureType="actual"
 *   />
 */
export function StatTile({
    label,
    value,
    figureType,
    change,
    hint,
    icon: Icon,
    className,
}: Props) {
    return (
        <div
            className={cn(
                'flex flex-col gap-2 rounded-lg border border-line bg-card p-4',
                className,
            )}
        >
            <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm text-ink-500">
                    {Icon && <Icon aria-hidden className="size-4" />}
                    {label}
                </span>
                {figureType && <FigureLabel type={figureType} />}
            </div>
            <span className="text-2xl font-semibold text-navy-900 tabular-nums">
                {value}
            </span>
            {change && (
                <span
                    className={cn(
                        'text-sm font-medium tabular-nums',
                        change.positive
                            ? 'text-emerald-700'
                            : 'text-danger-600',
                    )}
                >
                    {change.value}
                </span>
            )}
            {hint && <div className="text-xs text-ink-500">{hint}</div>}
        </div>
    );
}
