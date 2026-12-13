import { CountUp } from '@/components/shared/count-up';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { growRef } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { Balance } from '@/types/investments';

/**
 * Figma "Balance card" (task 18): the money REM recorded as paid, split into
 * confirmed (locked), waiting for REM and unallocated.
 */
export function BalanceCard({
    balance,
    className,
}: {
    balance: Balance;
    className?: string;
}) {
    const { t } = useTranslation();
    const { formatEUR } = useFormat();
    const share = (value: number) =>
        balance.paidEur > 0 ? (value / balance.paidEur) * 100 : 0;

    const rows = [
        {
            key: 'confirmed',
            label: t('Confirmed by REM'),
            value: balance.confirmedEur,
            dot: 'bg-emerald-600',
        },
        {
            key: 'pending',
            label: t('Waiting for REM'),
            value: balance.pendingEur,
            dot: 'bg-champagne-500',
        },
        {
            key: 'unallocated',
            label: t('Unallocated'),
            value: balance.unallocatedEur,
            dot: 'border border-line-strong bg-ivory-200',
        },
    ];

    return (
        <section
            aria-labelledby="balance-heading"
            className={cn(
                'rounded-2xl border border-line bg-card p-5 md:p-6',
                className,
            )}
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="balance-heading" className="text-sm text-ink-500">
                    {t('Paid in')}
                </h2>
                <span className="rounded-full bg-navy-100 px-2 py-0.5 text-[0.625rem] font-semibold tracking-wide text-navy-900 uppercase">
                    {t('Recorded by REM')}
                </span>
            </div>

            <p className="mt-2 text-4xl font-semibold text-navy-900 tabular-nums">
                <CountUp value={balance.paidEur} format={formatEUR} />
            </p>

            <div
                className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-ivory-200"
                role="img"
                aria-label={rows
                    .map((row) => `${row.label} ${formatEUR(row.value)}`)
                    .join(', ')}
            >
                <span ref={growRef} className="flex size-full">
                    <span
                        className="bg-emerald-600"
                        style={{ width: `${share(balance.confirmedEur)}%` }}
                    />
                    <span
                        className="bg-champagne-500"
                        style={{ width: `${share(balance.pendingEur)}%` }}
                    />
                </span>
            </div>

            <dl className="mt-4 grid gap-2.5 text-sm">
                {rows.map((row) => (
                    <div key={row.key} className="flex items-center gap-2.5">
                        <span
                            aria-hidden
                            className={cn(
                                'size-2 shrink-0 rounded-full',
                                row.dot,
                            )}
                        />
                        <dt className="min-w-0 flex-1 text-ink-700">
                            {row.label}
                        </dt>
                        <dd
                            className={cn(
                                'font-medium tabular-nums',
                                row.key === 'unallocated' && row.value > 0
                                    ? 'font-semibold text-champagne-700'
                                    : 'text-ink-900',
                            )}
                        >
                            <CountUp value={row.value} format={formatEUR} />
                        </dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}
