import { CircleCheck, PencilLine } from 'lucide-react';
import { Disclaimer } from '@/components/shared/disclaimer';
import { FigureLabel } from '@/components/shared/figure-label';
import { PlanStatusChip } from '@/components/shared/plan-status-chip';
import { Button } from '@/components/ui/button';
import { useFormat } from '@/hooks/use-format';
import { safely } from '@/lib/allocation';
import { formatDateTime, useTranslation } from '@/lib/i18n';
import { allocationAmounts, weightedReturn } from '@/lib/portfolio';
import { cn } from '@/lib/utils';
import { CATEGORY_COLORS } from './types';
import type { InvestmentCategory, InvestmentPlanData } from './types';

type Props = {
    plan: InvestmentPlanData;
    categories: InvestmentCategory[];
    canEdit: boolean;
    onEdit: () => void;
};

/**
 * A confirmed plan (Figma 04 "Investments – confirmed"): what was submitted,
 * when, and what happens next.
 */
export function PlanSummary({ plan, categories, canEdit, onEdit }: Props) {
    const { t, locale } = useTranslation();
    const { formatEUR, formatPercent } = useFormat();

    const amounts = new Map(
        safely(
            () => allocationAmounts(plan.totalCapitalEur, plan.allocations),
            [],
        ).map((row) => [row.categoryId, row.amountEur]),
    );
    const rows = categories
        .map((category) => ({
            category,
            percent:
                plan.allocations.find(
                    (allocation) => allocation.categoryId === category.id,
                )?.percent ?? 0,
        }))
        .filter((row) => row.percent > 0)
        .map((row, index) => ({
            ...row,
            color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
        }));
    const weighted = safely<number | null>(
        () =>
            weightedReturn(
                plan.allocations,
                categories.map((category) => ({
                    categoryId: category.id,
                    historicalReturnPct: category.historicalReturnPct,
                })),
            ),
        null,
    );

    const reviewed = plan.status === 'reviewed';
    const when = reviewed ? plan.reviewedAt : plan.submittedAt;

    return (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8">
            <div className="grid gap-6">
                <div
                    role="status"
                    className="flex gap-3 rounded-2xl border border-emerald-600/25 bg-emerald-100 p-4"
                >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                        <CircleCheck aria-hidden className="size-5" />
                    </span>
                    <div>
                        <p className="font-semibold text-emerald-700">
                            {reviewed
                                ? t('Your plan was reviewed by REM')
                                : t('Preferences confirmed')}
                        </p>
                        <p className="text-[13px] text-ink-700">
                            {reviewed
                                ? t('Your REM advisor will contact you.')
                                : t('The plan was submitted for REM review.')}
                        </p>
                        {when && (
                            <p className="mt-0.5 text-xs text-ink-500 tabular-nums">
                                {formatDateTime(when, locale)}
                            </p>
                        )}
                    </div>
                </div>

                <section className="grid gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="font-display text-xl text-navy-900 md:text-2xl">
                            {t('My investment plan')}
                        </h2>
                        <PlanStatusChip status={plan.status} />
                    </div>

                    <div className="grid gap-4 rounded-2xl border border-line bg-card p-5">
                        <div className="flex items-baseline justify-between gap-3">
                            <span className="text-sm text-ink-500">
                                {t('Total capital')}
                            </span>
                            <span className="text-2xl font-semibold text-navy-900 tabular-nums">
                                {formatEUR(plan.totalCapitalEur)}
                            </span>
                        </div>

                        <div
                            aria-hidden
                            className="flex h-2.5 overflow-hidden rounded-full bg-ivory-200"
                        >
                            {rows.map((row) => (
                                <span
                                    key={row.category.id}
                                    className={cn('h-full', row.color)}
                                    style={{ width: `${row.percent}%` }}
                                />
                            ))}
                        </div>

                        <ul className="grid gap-3">
                            {rows.map((row) => (
                                <li
                                    key={row.category.id}
                                    className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-3 text-sm"
                                >
                                    <span
                                        aria-hidden
                                        className={cn(
                                            'size-2.5 rounded-full',
                                            row.color,
                                        )}
                                    />
                                    <span className="text-ink-900">
                                        {row.category.name}
                                    </span>
                                    <span className="text-ink-500 tabular-nums">
                                        {formatPercent(row.percent, {
                                            decimals: 0,
                                            signed: false,
                                        })}
                                    </span>
                                    <span className="min-w-24 text-right font-semibold text-navy-900 tabular-nums">
                                        {formatEUR(
                                            amounts.get(row.category.id),
                                        )}
                                    </span>
                                </li>
                            ))}
                        </ul>

                        {weighted !== null && (
                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
                                <span className="text-sm text-ink-500">
                                    {t('Weighted historical return')}
                                </span>
                                <span className="flex items-center gap-2">
                                    <FigureLabel type="simulated" />
                                    <span className="text-lg font-semibold text-emerald-700 tabular-nums">
                                        {formatPercent(weighted)}
                                    </span>
                                </span>
                            </div>
                        )}
                    </div>
                </section>
            </div>

            <aside className="grid gap-4 lg:sticky lg:top-6">
                <section className="rounded-2xl border border-line bg-card p-5">
                    <h2 className="font-semibold text-navy-900">
                        {t('What happens next?')}
                    </h2>
                    <ol className="mt-3 grid gap-3 text-sm text-ink-700">
                        {[
                            t('REM reviews your plan.'),
                            t(
                                'Your REM advisor contacts you about the next steps.',
                            ),
                            t('No funds are transferred through the portal.'),
                        ].map((step, index) => (
                            <li key={step} className="flex gap-3">
                                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-champagne-100 text-xs font-semibold text-champagne-700">
                                    {index + 1}
                                </span>
                                <span className="pt-0.5">{step}</span>
                            </li>
                        ))}
                    </ol>
                </section>

                {canEdit && (
                    <div className="grid gap-2">
                        <Button
                            variant="outline"
                            onClick={onEdit}
                            className="h-12 rounded-full border-line-strong bg-white text-base font-semibold text-navy-900"
                        >
                            <PencilLine aria-hidden />
                            {t('Edit plan')}
                        </Button>
                        <p className="text-center text-xs text-ink-500">
                            {t(
                                'Changing the plan moves it back to draft until you confirm it again.',
                            )}
                        </p>
                    </div>
                )}

                <Disclaimer />
                <Disclaimer>
                    {t(
                        'No investment is executed and no funds are transferred. REM reviews the plan and contacts you.',
                    )}
                </Disclaimer>
            </aside>
        </div>
    );
}
