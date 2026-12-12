import { Head, useForm } from '@inertiajs/react';
import { ClipboardList, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { AllocationTotal } from '@/components/investments/allocation-total';
import { CapitalInput } from '@/components/investments/capital-input';
import { CategoryAllocationCard } from '@/components/investments/category-allocation-card';
import { PlanSummary } from '@/components/investments/plan-summary';
import type {
    InvestmentCategory,
    InvestmentPlanData,
} from '@/components/investments/types';
import { Disclaimer } from '@/components/shared/disclaimer';
import { EmptyState } from '@/components/shared/empty-state';
import { FigureLabel } from '@/components/shared/figure-label';
import { PlanStatusChip } from '@/components/shared/plan-status-chip';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useFormat } from '@/hooks/use-format';
import {
    plannedAllocations,
    safely,
    setPercent,
    toggleCategory,
} from '@/lib/allocation';
import { useTranslation } from '@/lib/i18n';
import {
    allocationAmounts,
    allocationStatus,
    allocationTotal,
    canConfirm,
    weightedReturn,
} from '@/lib/portfolio';
import type { Allocation, AllocationStatus } from '@/lib/portfolio';
import { cn } from '@/lib/utils';
import { submit, update } from '@/routes/investments';
import type { PageLayoutProps } from '@/types';

type Props = {
    categories: InvestmentCategory[];
    plan: InvestmentPlanData | null;
    canEdit: boolean;
};

type PlanForm = {
    total_capital_eur: number | null;
    allocations: Allocation[];
};

/**
 * My Investments (task 08, Figma 03 / 04): the investor sets the capital,
 * ticks categories and splits 100% between them, then confirms the plan
 * for REM review. No funds are transferred.
 */
export default function InvestmentsIndex({ categories, plan, canEdit }: Props) {
    const { t } = useTranslation();
    const { formatPercent } = useFormat();
    const [editing, setEditing] = useState(plan?.status === 'draft');

    const form = useForm<PlanForm>({
        total_capital_eur: plan?.totalCapitalEur ?? null,
        allocations: plan?.allocations ?? [],
    });

    const capital = form.data.total_capital_eur ?? 0;
    const planned = plannedAllocations(form.data.allocations);
    const total = safely(() => allocationTotal(planned), 0);
    const status = safely<AllocationStatus>(() => allocationStatus(total), {
        state: 'under',
        diff: 100,
    });
    const amounts = new Map(
        safely(() => allocationAmounts(capital, planned), []).map((row) => [
            row.categoryId,
            row.amountEur,
        ]),
    );
    const confirmable =
        canEdit && safely(() => canConfirm(capital, planned), false);
    // Only meaningful once the shares add up to exactly 100%.
    const weighted =
        status.state === 'exact'
            ? safely<number | null>(
                  () =>
                      weightedReturn(
                          planned,
                          categories.map((category) => ({
                              categoryId: category.id,
                              historicalReturnPct: category.historicalReturnPct,
                          })),
                      ),
                  null,
              )
            : null;
    const allocationError = Object.entries(form.errors).find(([key]) =>
        key.startsWith('allocations'),
    )?.[1];

    // What the server receives: categories at 0% are not part of the plan.
    form.transform((data) => ({
        total_capital_eur: data.total_capital_eur ?? 0,
        allocations: plannedAllocations(data.allocations).map((allocation) => ({
            category_id: allocation.categoryId,
            percent: allocation.percent,
        })),
    }));

    const saveDraft = () =>
        form.submit(update(), {
            preserveScroll: true,
            onSuccess: () => form.setDefaults(),
        });

    const confirm = () =>
        form.submit(submit(), {
            preserveScroll: true,
            onSuccess: () => {
                form.setDefaults();
                setEditing(false);
            },
        });

    const cancelEditing = () => {
        form.reset();
        form.clearErrors();
        setEditing(false);
    };

    if (!editing && plan && plan.status !== 'draft') {
        return (
            <>
                <Head title={t('Investments')} />
                <PlanSummary
                    plan={plan}
                    categories={categories}
                    canEdit={canEdit}
                    onEdit={() => setEditing(true)}
                />
            </>
        );
    }

    if (!editing) {
        return (
            <>
                <Head title={t('Investments')} />
                <EmptyState
                    icon={ClipboardList}
                    title={t('You have no investment plan yet')}
                    description={
                        canEdit
                            ? t(
                                  'Choose categories and decide how much of your capital goes to each. Nothing is invested until REM reviews the plan with you.',
                              )
                            : t('Investment plans are created by investors.')
                    }
                    action={
                        canEdit && (
                            <Button
                                onClick={() => setEditing(true)}
                                className="h-12 rounded-full bg-navy-900 px-6 text-base font-semibold text-white hover:bg-navy-800"
                            >
                                {t('Start my plan')}
                            </Button>
                        )
                    }
                />
            </>
        );
    }

    const actions = (layout: 'row' | 'stack') => (
        <div className={cn('grid gap-2', layout === 'row' && 'grid-cols-2')}>
            <Button
                onClick={confirm}
                disabled={!confirmable || form.processing}
                className={cn(
                    'h-11 rounded-full bg-navy-900 font-semibold text-white hover:bg-navy-800 disabled:bg-ivory-200 disabled:text-ink-400 disabled:opacity-100',
                    layout === 'row' && 'order-2',
                )}
            >
                {form.processing && <Spinner />}
                {t('Confirm plan')}
            </Button>
            <Button
                variant="outline"
                onClick={saveDraft}
                disabled={!canEdit || form.processing}
                className="h-11 rounded-full border-line-strong bg-white font-semibold text-navy-900"
            >
                {t('Save as draft')}
            </Button>
        </div>
    );

    const weightedReturnCard = (
        <div className="grid gap-1 rounded-2xl border border-line bg-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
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
            <p className="text-xs text-ink-500">
                {weighted === null
                    ? t('Shown once the allocation adds up to 100%.')
                    : t(
                          'Based on the historical returns of the selected categories.',
                      )}
            </p>
        </div>
    );

    const disclaimers = (
        <>
            <Disclaimer />
            <Disclaimer>
                {t(
                    'No investment is executed and no funds are transferred. REM reviews the plan and contacts you.',
                )}
            </Disclaimer>
        </>
    );

    return (
        <>
            <Head title={t('Investments')} />

            {plan && plan.status !== 'draft' && (
                <div
                    role="note"
                    className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-warning-600/40 bg-warning-100 p-4 text-sm text-ink-700"
                >
                    <TriangleAlert
                        aria-hidden
                        className="size-5 shrink-0 text-warning-600"
                    />
                    <p className="min-w-0 flex-1">
                        {t(
                            'You are editing a submitted plan. Saving or confirming moves it back to draft until you confirm it again.',
                        )}
                    </p>
                    <Button
                        variant="ghost"
                        onClick={cancelEditing}
                        className="min-h-11 font-semibold text-navy-900"
                    >
                        {t('Cancel editing')}
                    </Button>
                </div>
            )}

            <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8">
                <div className="grid gap-6">
                    <section className="grid gap-2">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="font-display text-xl text-navy-900 md:text-2xl">
                                {t('My investment plan')}
                            </h2>
                            <PlanStatusChip status="draft" />
                        </div>
                        <p className="text-sm text-ink-500">
                            {t(
                                'Choose the categories and the share of your capital you want to direct to each.',
                            )}
                        </p>
                    </section>

                    <CapitalInput
                        value={form.data.total_capital_eur}
                        onChange={(value) =>
                            form.setData('total_capital_eur', value)
                        }
                        error={form.errors.total_capital_eur}
                        disabled={!canEdit}
                    />

                    <section
                        aria-labelledby="categories-heading"
                        className="grid gap-3"
                    >
                        <h3
                            id="categories-heading"
                            className="text-xs font-semibold tracking-wider text-ink-500 uppercase"
                        >
                            {t('Categories · :count selected', {
                                count: form.data.allocations.length,
                            })}
                        </h3>

                        {categories.length === 0 && (
                            <EmptyState
                                title={t('No categories available yet')}
                                description={t(
                                    'REM adds the investment categories in the admin panel.',
                                )}
                            />
                        )}

                        {categories.map((category) => {
                            const allocation = form.data.allocations.find(
                                (row) => row.categoryId === category.id,
                            );

                            return (
                                <CategoryAllocationCard
                                    key={category.id}
                                    category={category}
                                    percent={allocation?.percent ?? null}
                                    amountEur={amounts.get(category.id) ?? 0}
                                    disabled={!canEdit}
                                    onToggle={(selected) =>
                                        form.setData(
                                            'allocations',
                                            toggleCategory(
                                                form.data.allocations,
                                                category.id,
                                                selected,
                                            ),
                                        )
                                    }
                                    onPercentChange={(percent) =>
                                        form.setData(
                                            'allocations',
                                            setPercent(
                                                form.data.allocations,
                                                category.id,
                                                percent,
                                            ),
                                        )
                                    }
                                />
                            );
                        })}
                    </section>

                    <div className="grid gap-3 lg:hidden">
                        {weightedReturnCard}
                        {disclaimers}
                    </div>
                </div>

                <aside className="hidden lg:sticky lg:top-6 lg:grid lg:gap-4">
                    <AllocationTotal
                        total={total}
                        status={status}
                        error={allocationError}
                    >
                        <div className="mt-1">{actions('stack')}</div>
                    </AllocationTotal>
                    {weightedReturnCard}
                    {disclaimers}
                </aside>
            </div>

            {/* Below 1024px the total and both actions stay in view, above the
                bottom navigation (phones) and the on-screen keyboard. */}
            <div className="fixed inset-x-0 bottom-[calc(4rem+1px+env(safe-area-inset-bottom))] z-30 border-t border-line bg-background/95 px-4 py-3 backdrop-blur md:bottom-0 md:left-64 md:px-8 lg:hidden">
                <AllocationTotal
                    total={total}
                    status={status}
                    error={allocationError}
                    className="gap-2 p-3"
                >
                    {actions('row')}
                </AllocationTotal>
            </div>
            <div aria-hidden className="h-44 lg:hidden" />
        </>
    );
}

InvestmentsIndex.layout = {
    titleKey: 'Investments',
} satisfies PageLayoutProps;
