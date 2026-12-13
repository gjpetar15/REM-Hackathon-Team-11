import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Building2, Lock, Send, Wallet, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AllocationCategory } from '@/components/investments/allocation-category';
import type { ProjectAmount } from '@/components/investments/allocation-category';
import { sliderStep } from '@/components/investments/amount-slider';
import { EmptyState } from '@/components/shared/empty-state';
import { ProgressBar } from '@/components/shared/progress-bar';
import { Button } from '@/components/ui/button';
import { useFormat } from '@/hooks/use-format';
import { amountInputValue, parseAmount } from '@/lib/amount';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { index as investmentsIndex } from '@/routes/investments';
import { store } from '@/routes/investments/allocations';
import type { PageLayoutProps } from '@/types';
import type {
    AllocatableCategory,
    AllocatableProject,
} from '@/types/investments';

type Props = {
    unallocatedEur: number;
    categories: AllocatableCategory[];
    preselectedProject: string | null;
};

type Row = ProjectAmount & { id: number };

const round2 = (value: number) => Math.round(value * 100) / 100;

const isInvalid = (text: string, amount: number | null) =>
    text.trim() !== '' && (amount === null || (amount > 0 && amount < 1));

/** "Left to allocate" (or "Over by"), the amount and how much is placed. */
function BalanceFigure({
    unallocatedEur,
    remaining,
    compact = false,
}: {
    unallocatedEur: number;
    remaining: number;
    compact?: boolean;
}) {
    const { t } = useTranslation();
    const { formatEUR } = useFormat();
    const over = remaining < 0;

    return (
        <div aria-live="polite" className="min-w-0">
            <p className={cn('text-ink-500', compact ? 'text-xs' : 'text-sm')}>
                {over
                    ? t('Over your unallocated money by')
                    : t('Left to allocate')}
            </p>
            <p
                className={cn(
                    'font-semibold tabular-nums',
                    compact ? 'text-lg' : 'text-3xl',
                    over ? 'text-danger-600' : 'text-navy-900',
                )}
            >
                {formatEUR(Math.abs(remaining))}
            </p>
            {!compact && (
                <p className="text-xs text-ink-500">
                    {t('of :total you can allocate', {
                        total: formatEUR(unallocatedEur),
                    })}
                </p>
            )}
        </div>
    );
}

function ErrorNote({
    message,
    className,
}: {
    message: string | null;
    className?: string;
}) {
    if (!message) {
        return null;
    }

    return (
        <p
            role="alert"
            className={cn(
                'rounded-xl bg-danger-100 px-4 py-3 text-sm text-danger-600',
                className,
            )}
        >
            {message}
        </p>
    );
}

/**
 * The allocation screen (task 18, REM's feedback): everything on one screen.
 * Open a category to see its projects, set each amount with a slider or by
 * typing it, check the summary and send. Several categories can be mixed;
 * the server re-checks everything (SubmitAllocations).
 */
export default function Allocate({
    unallocatedEur,
    categories,
    preselectedProject,
}: Props) {
    const { t, locale } = useTranslation();
    const { formatEUR } = useFormat();

    const lookup = useMemo(() => {
        const map = new Map<
            number,
            { project: AllocatableProject; category: AllocatableCategory }
        >();

        for (const category of categories) {
            for (const project of category.projects) {
                map.set(project.id, { project, category });
            }
        }

        return map;
    }, [categories]);

    // "Allocate to this project" on a project page opens its category.
    const preselected = [...lookup.values()].find(
        (item) => item.project.slug === preselectedProject,
    );

    const [openIds, setOpenIds] = useState<Set<number>>(() => {
        if (preselected) {
            return new Set([preselected.category.id]);
        }

        return new Set(categories.length === 1 ? [categories[0].id] : []);
    });
    const [texts, setTexts] = useState<Record<number, string>>({});
    const [processing, setProcessing] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);

    const preselectedId = preselected?.project.id ?? null;

    useEffect(() => {
        if (preselectedId !== null) {
            document
                .getElementById(`project-${preselectedId}`)
                ?.scrollIntoView({ block: 'center' });
        }
    }, [preselectedId]);

    const rows: Row[] = Object.entries(texts)
        .map(([id, text]) => {
            const amount = parseAmount(text, locale);

            return {
                id: Number(id),
                text,
                amount,
                invalid: isInvalid(text, amount),
            };
        })
        .filter((row) => lookup.has(row.id));
    const chosen = rows.filter((row) => (row.amount ?? 0) > 0);
    const allocatedNow = round2(
        chosen.reduce((sum, row) => sum + (row.amount ?? 0), 0),
    );
    const remaining = round2(unallocatedEur - allocatedNow);
    const hasInvalid = rows.some((row) => row.invalid);
    const canSend =
        chosen.length > 0 && !hasInvalid && remaining >= 0 && !processing;
    const step = sliderStep(unallocatedEur);
    const scaleMax = Math.ceil(unallocatedEur / step) * step;

    const amountFor = (id: number): ProjectAmount => {
        const text = texts[id] ?? '';
        const amount = parseAmount(text, locale);

        return { text, amount, invalid: isInvalid(text, amount) };
    };

    const totalIn = (category: AllocatableCategory) =>
        round2(
            chosen
                .filter(
                    (row) => lookup.get(row.id)?.category.id === category.id,
                )
                .reduce((sum, row) => sum + (row.amount ?? 0), 0),
        );

    const setText = (id: number, text: string) => {
        setServerError(null);
        setTexts((current) => ({ ...current, [id]: text }));
    };

    const setAmount = (id: number, value: number) =>
        setText(id, value > 0 ? amountInputValue(round2(value)) : '');

    const fillRest = (id: number) =>
        setAmount(id, (amountFor(id).amount ?? 0) + Math.max(0, remaining));

    const toggleCategory = (id: number) =>
        setOpenIds((current) => {
            const next = new Set(current);

            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }

            return next;
        });

    const send = () => {
        router.post(
            store().url,
            {
                allocations: chosen.map((row) => ({
                    project_id: row.id,
                    amount_eur: row.amount,
                })),
            },
            {
                preserveScroll: true,
                onStart: () => {
                    setProcessing(true);
                    setServerError(null);
                },
                onFinish: () => setProcessing(false),
                onError: (errors) =>
                    setServerError(
                        Object.values(errors)[0] ??
                            t('Something went wrong. Please try again.'),
                    ),
            },
        );
    };

    const backLink = (
        <Link
            href={investmentsIndex()}
            className="inline-flex w-fit items-center gap-2 text-sm font-medium text-ink-700 hover:text-navy-900"
        >
            <ArrowLeft aria-hidden className="size-4" />
            {t('Back to my investments')}
        </Link>
    );

    if (unallocatedEur <= 0 || categories.length === 0) {
        const noMoney = unallocatedEur <= 0;

        return (
            <>
                <Head title={t('Allocate money')} />
                <div className="grid gap-4">
                    {backLink}
                    <EmptyState
                        icon={noMoney ? Wallet : Building2}
                        title={
                            noMoney
                                ? t('You have no unallocated money right now.')
                                : t('There are no open projects right now.')
                        }
                        description={
                            noMoney
                                ? t(
                                      'When REM records a new payment, you can allocate it here.',
                                  )
                                : t('Please check back later.')
                        }
                        className="rounded-2xl border border-line bg-card"
                    />
                </div>
            </>
        );
    }

    const sendButton = (className?: string) => (
        <Button
            type="button"
            size="lg"
            className={cn('min-h-12', className)}
            disabled={!canSend}
            onClick={send}
        >
            <Send aria-hidden />
            {t('Send to REM')}
        </Button>
    );

    return (
        <>
            <Head title={t('Allocate money')} />

            <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-8">
                <div className="grid gap-5">
                    {backLink}

                    <p className="max-w-prose text-sm text-ink-700">
                        {t(
                            'Open a category to see its projects, then move the sliders to choose how much goes to each. You can combine several categories and send everything at once.',
                        )}
                    </p>

                    <ul className="grid gap-3">
                        {categories.map((category) => (
                            <AllocationCategory
                                key={category.id}
                                category={category}
                                open={openIds.has(category.id)}
                                onToggle={() => toggleCategory(category.id)}
                                total={totalIn(category)}
                                highlightedProjectId={preselectedId}
                                unallocatedEur={unallocatedEur}
                                remaining={remaining}
                                step={step}
                                scaleMax={scaleMax}
                                amountFor={amountFor}
                                onText={setText}
                                onSlide={setAmount}
                                onRest={fillRest}
                            />
                        ))}
                    </ul>
                </div>

                <aside
                    aria-labelledby="allocation-summary"
                    className="grid grid-cols-[minmax(0,1fr)] gap-4 rounded-2xl border border-line bg-card p-5 lg:sticky lg:top-6"
                >
                    <div className="hidden gap-3 lg:grid">
                        <BalanceFigure
                            unallocatedEur={unallocatedEur}
                            remaining={remaining}
                        />
                        <ProgressBar
                            value={(allocatedNow / unallocatedEur) * 100}
                            label={t('Placed on projects')}
                        />
                    </div>

                    <h2
                        id="allocation-summary"
                        className="font-display text-xl text-navy-900 lg:border-t lg:border-line lg:pt-4"
                    >
                        {t('Your allocation')}
                    </h2>

                    {chosen.length === 0 ? (
                        <p className="text-sm text-ink-500">
                            {t(
                                'Nothing chosen yet. Open a category and move a slider.',
                            )}
                        </p>
                    ) : (
                        <ul className="-my-1 divide-y divide-line">
                            {chosen.map((row) => {
                                const item = lookup.get(row.id);

                                return (
                                    <li
                                        key={row.id}
                                        className="flex items-center gap-2 py-2"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-semibold text-ink-900">
                                                {item?.project.name}
                                            </p>
                                            <p className="truncate text-xs text-ink-500">
                                                {item?.category.name}
                                            </p>
                                        </div>
                                        <span className="text-sm font-semibold text-ink-900 tabular-nums">
                                            {formatEUR(row.amount)}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setText(row.id, '')}
                                            className="flex size-9 shrink-0 items-center justify-center rounded-full text-ink-500 hover:bg-ivory-100 hover:text-ink-900 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                        >
                                            <X aria-hidden className="size-4" />
                                            <span className="sr-only">
                                                {t('Remove :project', {
                                                    project:
                                                        item?.project.name ??
                                                        '',
                                                })}
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}

                    <div className="flex items-baseline justify-between gap-3 border-t border-line pt-3 text-sm">
                        <span className="font-medium text-ink-700">
                            {t('To send to REM')}
                        </span>
                        <span className="text-base font-semibold text-navy-900 tabular-nums">
                            {formatEUR(allocatedNow)}
                        </span>
                    </div>

                    <p className="flex gap-2.5 rounded-xl bg-ivory-100 px-4 py-3 text-xs text-ink-700">
                        <Lock
                            aria-hidden
                            className="mt-0.5 size-3.5 shrink-0"
                        />
                        {t(
                            'Once REM confirms an allocation it is locked and can no longer be moved. Until then you can change or withdraw it.',
                        )}
                    </p>

                    <ErrorNote
                        message={serverError}
                        className="hidden lg:block"
                    />
                    {sendButton('hidden w-full lg:inline-flex')}
                </aside>

                {/* Phones and tablets: always within reach, above the bottom navigation. */}
                <div className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 grid gap-2 rounded-2xl border border-line-strong bg-card p-3 shadow-lg md:bottom-4 lg:hidden">
                    <ErrorNote message={serverError} />
                    <div className="flex items-center gap-3">
                        <div className="min-w-0 flex-1">
                            <BalanceFigure
                                unallocatedEur={unallocatedEur}
                                remaining={remaining}
                                compact
                            />
                        </div>
                        {sendButton()}
                    </div>
                    <ProgressBar
                        value={(allocatedNow / unallocatedEur) * 100}
                        showValue={false}
                    />
                </div>
            </div>
        </>
    );
}

Allocate.layout = {
    titleKey: 'Allocate money',
} satisfies PageLayoutProps;
