import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { growRef } from '@/lib/motion';
import { cn } from '@/lib/utils';

type Props = {
    /** 0 to 100. Values outside are clamped. */
    value: number;
    /** Visible label above the bar; also its accessible name. */
    label?: string;
    /** Show the percentage next to the label (default true). */
    showValue?: boolean;
    /** 'positive' (emerald) only for performance, e.g. a realised return. */
    tone?: 'default' | 'positive';
    className?: string;
};

/**
 * <ProgressBar value={project.progress_pct} label={t('Construction progress')} />
 */
export function ProgressBar({
    value,
    label,
    showValue = true,
    tone = 'default',
    className,
}: Props) {
    const { t } = useTranslation();
    const { formatPercent } = useFormat();
    const clamped = Math.min(100, Math.max(0, value));

    return (
        <div className={cn('grid gap-1.5', className)}>
            {(label || showValue) && (
                <div className="flex items-baseline justify-between gap-2 text-sm">
                    {label && <span className="text-ink-700">{label}</span>}
                    {showValue && (
                        <span className="ml-auto font-medium text-navy-900 tabular-nums">
                            {formatPercent(clamped, {
                                decimals: 0,
                                signed: false,
                            })}
                        </span>
                    )}
                </div>
            )}
            <div
                role="progressbar"
                aria-label={label ?? t('Progress')}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={clamped}
                className="h-2 overflow-hidden rounded-full bg-ivory-200"
            >
                <div
                    ref={growRef}
                    className={cn(
                        'h-full rounded-full',
                        tone === 'positive'
                            ? 'bg-emerald-600'
                            : 'bg-champagne-500',
                    )}
                    style={{ width: `${clamped}%` }}
                />
            </div>
        </div>
    );
}
