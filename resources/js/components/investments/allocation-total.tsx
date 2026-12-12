import { CircleAlert, CircleCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import type { AllocationStatus } from '@/lib/portfolio';
import { cn } from '@/lib/utils';

type Props = {
    total: number;
    status: AllocationStatus;
    /** Server message for the allocation (e.g. a rejected submission). */
    error?: string;
    /** Buttons shown under the total (the mobile bar keeps them in view). */
    children?: ReactNode;
    className?: string;
};

const tone = {
    over: {
        box: 'border-warning-600/40 bg-warning-100',
        value: 'text-warning-600',
        bar: 'bg-warning-600',
    },
    under: {
        box: 'border-line bg-card',
        value: 'text-navy-900',
        bar: 'bg-champagne-500',
    },
    exact: {
        box: 'border-emerald-600/30 bg-emerald-100',
        value: 'text-emerald-700',
        bar: 'bg-emerald-600',
    },
} as const;

/**
 * "115% / 100%" with the hint from allocationStatus (task 07):
 * reduce by X%, add X%, or ready to confirm.
 */
export function AllocationTotal({
    total,
    status,
    error,
    children,
    className,
}: Props) {
    const { t } = useTranslation();
    const { formatPercent } = useFormat();
    const percent = (value: number) =>
        formatPercent(value, {
            decimals: Number.isInteger(value) ? 0 : 2,
            signed: false,
        });

    const message =
        status.state === 'over'
            ? t('Reduce by :value to confirm the plan.', {
                  value: percent(status.diff),
              })
            : status.state === 'under'
              ? t('Add :value to reach 100%.', { value: percent(status.diff) })
              : t('Ready to confirm.');

    return (
        <section
            aria-label={t('Total allocation')}
            data-state={status.state}
            className={cn(
                'grid gap-2.5 rounded-2xl border p-4',
                tone[status.state].box,
                className,
            )}
        >
            <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-sm font-semibold text-navy-900">
                    {t('Total allocation')}
                </h2>
                <p
                    className={cn(
                        'text-lg font-semibold tabular-nums',
                        tone[status.state].value,
                    )}
                >
                    {percent(total)} / 100%
                </p>
            </div>

            <div
                role="progressbar"
                aria-label={t('Total allocation')}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.min(100, total)}
                className="h-2 overflow-hidden rounded-full bg-ivory-200"
            >
                <div
                    className={cn(
                        'h-full rounded-full transition-[width]',
                        tone[status.state].bar,
                    )}
                    style={{ width: `${Math.min(100, total)}%` }}
                />
            </div>

            <p
                aria-live="polite"
                className={cn(
                    'flex items-start gap-1.5 text-[13px]',
                    status.state === 'exact'
                        ? 'text-emerald-700'
                        : status.state === 'over'
                          ? 'text-warning-600'
                          : 'text-ink-700',
                )}
            >
                {status.state === 'exact' ? (
                    <CircleCheck
                        aria-hidden
                        className="mt-0.5 size-4 shrink-0"
                    />
                ) : (
                    <CircleAlert
                        aria-hidden
                        className="mt-0.5 size-4 shrink-0"
                    />
                )}
                {message}
            </p>

            {error && (
                <p
                    role="alert"
                    className="text-[13px] font-medium text-danger-600"
                >
                    {error}
                </p>
            )}

            {children}
        </section>
    );
}
