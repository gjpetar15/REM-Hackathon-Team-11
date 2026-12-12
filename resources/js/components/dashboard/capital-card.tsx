import { Link } from '@inertiajs/react';
import { ArrowRight, Wallet } from 'lucide-react';
import { segmentColour } from '@/components/dashboard/allocation-colours';
import { Disclaimer } from '@/components/shared/disclaimer';
import { FigureLabel } from '@/components/shared/figure-label';
import { PlanStatusChip } from '@/components/shared/plan-status-chip';
import { Button } from '@/components/ui/button';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { index as investments } from '@/routes/investments';
import type { DashboardPlan } from '@/types/dashboard';

const card = 'rounded-2xl border border-line bg-card p-5 md:p-6';

/** No plan yet: short explanation and the way to Investments. */
function EmptyCapitalCard() {
    const { t } = useTranslation();

    return (
        <section
            aria-labelledby="capital-heading"
            className={cn(card, 'flex flex-col items-start gap-3')}
        >
            <span className="flex size-11 items-center justify-center rounded-xl bg-ivory-100 text-champagne-700">
                <Wallet aria-hidden className="size-5" />
            </span>
            <h2
                id="capital-heading"
                className="font-display text-xl text-navy-900"
            >
                {t("You don't have an investment plan yet.")}
            </h2>
            <p className="max-w-md text-sm text-ink-500">
                {t(
                    'Choose categories and split your capital: your overview appears here.',
                )}
            </p>
            <Button asChild className="mt-1 min-h-11">
                <Link href={investments()}>
                    {t('Create your investment plan')}
                    <ArrowRight aria-hidden />
                </Link>
            </Button>
        </section>
    );
}

/**
 * "My investment capital" (Figma 02 · Dashboard): total capital, weighted
 * historical return of the selected categories, allocation bar and legend.
 */
export function CapitalCard({ plan }: { plan: DashboardPlan | null }) {
    const { t } = useTranslation();
    const { formatEUR, formatPercent } = useFormat();

    if (plan === null) {
        return <EmptyCapitalCard />;
    }

    const hasAllocations = plan.allocations.length > 0;

    return (
        <section aria-labelledby="capital-heading" className={card}>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="capital-heading" className="text-sm text-ink-500">
                    {t('My investment capital')}
                </h2>
                <PlanStatusChip status={plan.status} />
            </div>

            <div className="mt-3 grid gap-4 lg:grid-cols-2 lg:items-end">
                <p className="flex flex-wrap items-center gap-2">
                    <span className="text-4xl font-semibold text-navy-900 tabular-nums">
                        {formatEUR(plan.totalCapitalEur)}
                    </span>
                    {/* The plan is the investor's intention: no money moves. */}
                    <FigureLabel type="target" />
                </p>

                {plan.weightedReturnPct !== null && (
                    <div className="grid gap-1.5">
                        <p className="text-sm text-ink-500">
                            {t(
                                'Historical average return of the selected categories',
                            )}
                        </p>
                        <p className="flex flex-wrap items-center gap-2">
                            <FigureLabel type={plan.returnFigureType} />
                            <span
                                className={cn(
                                    'text-2xl font-semibold tabular-nums',
                                    plan.weightedReturnPct >= 0
                                        ? 'text-emerald-700'
                                        : 'text-danger-600',
                                )}
                            >
                                {formatPercent(plan.weightedReturnPct)}
                            </span>
                        </p>
                    </div>
                )}
            </div>

            {hasAllocations ? (
                <>
                    <div
                        className="mt-5 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-ivory-200"
                        role="img"
                        aria-label={plan.allocations
                            .map(
                                (allocation) =>
                                    `${allocation.name} ${formatPercent(allocation.percent, { decimals: 0, signed: false })}`,
                            )
                            .join(', ')}
                    >
                        {plan.allocations.map((allocation, index) => (
                            <span
                                key={allocation.categoryId}
                                className={segmentColour(index)}
                                style={{ width: `${allocation.percent}%` }}
                            />
                        ))}
                    </div>

                    <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-xs text-ink-700 sm:grid-cols-2">
                        {plan.allocations.map((allocation, index) => (
                            <li
                                key={allocation.categoryId}
                                className="flex min-w-0 items-center gap-2"
                            >
                                <span
                                    aria-hidden
                                    className={cn(
                                        'size-2 shrink-0 rounded-full',
                                        segmentColour(index),
                                    )}
                                />
                                <span className="truncate">
                                    {allocation.name}
                                </span>
                                <span className="ml-auto shrink-0 text-ink-500 tabular-nums">
                                    {formatPercent(allocation.percent, {
                                        decimals: 0,
                                        signed: false,
                                    })}{' '}
                                    · {formatEUR(allocation.amountEur)}
                                </span>
                            </li>
                        ))}
                    </ul>
                </>
            ) : (
                <p className="mt-4 text-sm text-ink-500">
                    {t('No categories selected yet.')}
                </p>
            )}

            <Disclaimer className="mt-4">
                {t(
                    'Historical return is neither earnings realised for this investor nor a forecast.',
                )}
            </Disclaimer>

            {plan.status === 'draft' && (
                <Button asChild variant="outline" className="mt-4 min-h-11">
                    <Link href={investments()}>
                        {t('Complete your plan')}
                        <ArrowRight aria-hidden />
                    </Link>
                </Button>
            )}
        </section>
    );
}
