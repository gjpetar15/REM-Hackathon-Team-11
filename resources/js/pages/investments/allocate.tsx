import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Building2,
    Lock,
    Plus,
    Send,
    Wallet,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { AllocationStepper } from '@/components/investments/allocation-stepper';
import type { GuideStep } from '@/components/investments/allocation-stepper';
import { CategoryIcon } from '@/components/shared/category-icon';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useFormat } from '@/hooks/use-format';
import { amountInputValue, parseAmount } from '@/lib/amount';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { index as investmentsIndex } from '@/routes/investments';
import { store } from '@/routes/investments/allocations';
import type { PageLayoutProps } from '@/types';

type GuideProject = {
    id: number;
    slug: string;
    name: string;
    location: string | null;
    targetReturnPct: number | null;
    coverImageUrl: string | null;
};

type GuideCategory = {
    id: number;
    slug: string;
    name: string | null;
    icon: string | null;
    historicalReturnPct: number | null;
    figureType: string;
    projects: GuideProject[];
};

type Props = {
    unallocatedEur: number;
    categories: GuideCategory[];
    preselectedProject: string | null;
};

type SelectionRow = { id: number; text: string; amount: number | null };

const round2 = (value: number) => Math.round(value * 100) / 100;

const cardChoice =
    'flex cursor-pointer items-center gap-3 rounded-2xl border bg-card p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring';
const selectedRing = 'border-emerald-600 ring-1 ring-emerald-600';
const linkButton =
    'inline-flex w-fit items-center gap-2 rounded-md text-sm font-medium text-champagne-700 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

/** Step 1: one radio card per category with open projects. */
function CategoryStep({
    categories,
    categoryId,
    onChoose,
    selectedIn,
}: {
    categories: GuideCategory[];
    categoryId: number | null;
    onChoose: (id: number) => void;
    selectedIn: (category: GuideCategory) => number;
}) {
    const { t } = useTranslation();
    const { formatEUR, formatPercent } = useFormat();

    return (
        <fieldset className="grid gap-3">
            <legend className="sr-only">{t('Category')}</legend>
            {categories.map((item) => {
                const selected = item.id === categoryId;
                const inCategory = selectedIn(item);

                return (
                    <label
                        key={item.id}
                        className={cn(
                            cardChoice,
                            selected
                                ? selectedRing
                                : 'border-line hover:border-line-strong',
                        )}
                    >
                        <input
                            type="radio"
                            name="category"
                            value={item.id}
                            checked={selected}
                            onChange={() => onChoose(item.id)}
                            className="sr-only"
                        />
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ivory-100 text-champagne-700">
                            <CategoryIcon icon={item.icon} slug={item.slug} />
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="block font-semibold text-ink-900">
                                {item.name}
                            </span>
                            <span className="block text-xs text-ink-500">
                                {item.projects.length === 1
                                    ? t(':count open project', {
                                          count: item.projects.length,
                                      })
                                    : t(':count open projects', {
                                          count: item.projects.length,
                                      })}
                                {item.historicalReturnPct !== null &&
                                    ` · ${t('historical return')} ${formatPercent(item.historicalReturnPct)}`}
                            </span>
                        </span>
                        {inCategory > 0 && (
                            <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700 tabular-nums">
                                {formatEUR(inCategory)}
                            </span>
                        )}
                    </label>
                );
            })}
        </fieldset>
    );
}

/** Step 2: tick projects of the chosen category and enter amounts. */
function ProjectStep({
    category,
    amounts,
    selection,
    onToggle,
    onAmount,
    onQuick,
}: {
    category: GuideCategory;
    amounts: Record<number, string>;
    selection: SelectionRow[];
    onToggle: (id: number) => void;
    onAmount: (id: number, text: string) => void;
    onQuick: (id: number, fraction: number | 'rest') => void;
}) {
    const { t } = useTranslation();
    const { formatPercent } = useFormat();
    const quick = [
        ['25%', 0.25],
        ['50%', 0.5],
        [t('All remaining'), 'rest'],
    ] as const;

    return (
        <ul className="grid gap-3">
            {category.projects.map((project) => {
                const selected = project.id in amounts;
                const row = selection.find((item) => item.id === project.id);
                const invalid =
                    row !== undefined &&
                    row.text !== '' &&
                    (row.amount === null || row.amount < 1);

                return (
                    <li
                        key={project.id}
                        className={cn(
                            'grid gap-3 rounded-2xl border bg-card p-4',
                            selected ? selectedRing : 'border-line',
                        )}
                    >
                        <label className="flex cursor-pointer items-start gap-3">
                            <input
                                type="checkbox"
                                checked={selected}
                                onChange={() => onToggle(project.id)}
                                className="mt-0.5 size-5 shrink-0 accent-emerald-700"
                            />
                            <span className="min-w-0">
                                <span className="block font-semibold text-ink-900">
                                    {project.name}
                                </span>
                                <span className="block text-xs text-ink-500">
                                    {[
                                        project.location,
                                        project.targetReturnPct !== null
                                            ? `${t('target return')} ${formatPercent(project.targetReturnPct)}`
                                            : null,
                                    ]
                                        .filter(Boolean)
                                        .join(' · ')}
                                </span>
                            </span>
                        </label>

                        {selected && (
                            <div className="grid gap-2 sm:pl-8">
                                <label
                                    htmlFor={`amount-${project.id}`}
                                    className="text-xs font-medium text-ink-500"
                                >
                                    {t('Amount (€)')}
                                </label>
                                <Input
                                    id={`amount-${project.id}`}
                                    inputMode="decimal"
                                    autoComplete="off"
                                    placeholder="0"
                                    value={amounts[project.id]}
                                    onChange={(event) =>
                                        onAmount(project.id, event.target.value)
                                    }
                                    aria-invalid={invalid || undefined}
                                    className="h-11 text-base"
                                />
                                {invalid && (
                                    <p className="text-xs text-danger-600">
                                        {t('Enter an amount of at least €1.')}
                                    </p>
                                )}
                                <div className="flex flex-wrap gap-2">
                                    {quick.map(([label, fraction]) => (
                                        <button
                                            key={label}
                                            type="button"
                                            onClick={() =>
                                                onQuick(project.id, fraction)
                                            }
                                            className="min-h-9 rounded-full border border-line bg-card px-3 text-xs font-medium text-ink-700 hover:border-line-strong focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </li>
                );
            })}
        </ul>
    );
}

/** Step 3: what will be sent, with a way to remove a project. */
function ReviewList({
    selection,
    lookup,
    allocatedNow,
    remaining,
    onRemove,
}: {
    selection: SelectionRow[];
    lookup: Map<number, { project: GuideProject; category: GuideCategory }>;
    allocatedNow: number;
    remaining: number;
    onRemove: (id: number) => void;
}) {
    const { t } = useTranslation();
    const { formatEUR } = useFormat();

    return (
        <div className="rounded-2xl border border-line bg-card px-5">
            <ul className="divide-y divide-line">
                {selection.map((row) => {
                    const item = lookup.get(row.id);

                    return (
                        <li
                            key={row.id}
                            className="flex items-center gap-3 py-3.5"
                        >
                            <div className="min-w-0 flex-1">
                                <p className="font-semibold text-ink-900">
                                    {item?.project.name}
                                </p>
                                <p className="text-xs text-ink-500">
                                    {item?.category.name}
                                </p>
                            </div>
                            <span className="font-semibold text-ink-900 tabular-nums">
                                {formatEUR(row.amount ?? 0)}
                            </span>
                            <button
                                type="button"
                                onClick={() => onRemove(row.id)}
                                className="flex size-9 shrink-0 items-center justify-center rounded-full text-ink-500 hover:bg-ivory-100 hover:text-ink-900 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                                <X aria-hidden className="size-4" />
                                <span className="sr-only">
                                    {t('Remove :project', {
                                        project: item?.project.name ?? '',
                                    })}
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ul>
            <dl className="grid gap-1.5 border-t border-line py-3.5 text-sm">
                <div className="flex justify-between">
                    <dt className="font-medium text-ink-700">
                        {t('To send to REM')}
                    </dt>
                    <dd className="font-semibold text-navy-900 tabular-nums">
                        {formatEUR(allocatedNow)}
                    </dd>
                </div>
                <div className="flex justify-between">
                    <dt className="text-ink-500">{t('Left after sending')}</dt>
                    <dd className="text-ink-700 tabular-nums">
                        {formatEUR(Math.max(0, remaining))}
                    </dd>
                </div>
            </dl>
        </div>
    );
}

/**
 * The allocation guide (task 18, Figma 18.5–18.7): 1 choose a category,
 * 2 tick projects and enter amounts, 3 review and send to REM. Several
 * categories can be combined before sending; the server re-checks
 * everything (SubmitAllocations).
 */
export default function AllocateGuide({
    unallocatedEur,
    categories,
    preselectedProject,
}: Props) {
    const { t, locale } = useTranslation();
    const { formatEUR } = useFormat();

    const lookup = useMemo(() => {
        const map = new Map<
            number,
            { project: GuideProject; category: GuideCategory }
        >();

        for (const category of categories) {
            for (const project of category.projects) {
                map.set(project.id, { project, category });
            }
        }

        return map;
    }, [categories]);

    // "Allocate to this project" from a project page starts at step 2.
    const preselected = [...lookup.values()].find(
        (item) => item.project.slug === preselectedProject,
    );

    const [step, setStep] = useState<GuideStep>(preselected ? 2 : 1);
    const [categoryId, setCategoryId] = useState<number | null>(
        preselected?.category.id ?? null,
    );
    const [amounts, setAmounts] = useState<Record<number, string>>(
        preselected ? { [preselected.project.id]: '' } : {},
    );
    const [processing, setProcessing] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);

    const selection: SelectionRow[] = Object.entries(amounts)
        .map(([id, text]) => ({
            id: Number(id),
            text,
            amount: parseAmount(text, locale),
        }))
        .filter((row) => lookup.has(row.id));
    const allocatedNow = round2(
        selection.reduce((sum, row) => sum + (row.amount ?? 0), 0),
    );
    const remaining = round2(unallocatedEur - allocatedNow);
    const incomplete = selection.some(
        (row) => row.amount === null || row.amount < 1,
    );
    const canReview = selection.length > 0 && !incomplete && remaining >= 0;
    const category = categories.find((item) => item.id === categoryId) ?? null;

    const selectedIn = (item: GuideCategory) =>
        round2(
            selection
                .filter((row) => lookup.get(row.id)?.category.id === item.id)
                .reduce((sum, row) => sum + (row.amount ?? 0), 0),
        );

    const toggleProject = (id: number) =>
        setAmounts((current) => {
            const next = { ...current };

            if (id in next) {
                delete next[id];
            } else {
                next[id] = '';
            }

            return next;
        });

    const setAmount = (id: number, text: string) =>
        setAmounts((current) => ({ ...current, [id]: text }));

    /** 25% / 50% of the money to allocate, or all that is left, for one project. */
    const quickAmount = (id: number, fraction: number | 'rest') => {
        const own = selection.find((row) => row.id === id)?.amount ?? 0;
        const available = round2(remaining + own);
        const value =
            fraction === 'rest'
                ? available
                : Math.min(available, Math.floor(unallocatedEur * fraction));

        setAmount(id, amountInputValue(Math.max(0, value)));
    };

    const send = () => {
        router.post(
            store().url,
            {
                allocations: selection.map((row) => ({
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

    return (
        <>
            <Head title={t('Allocate money')} />

            <div className="mx-auto grid w-full max-w-2xl grid-cols-[minmax(0,1fr)] gap-5">
                {backLink}

                <AllocationStepper step={step} />

                <div
                    className={cn(
                        'flex items-center justify-between gap-3 rounded-2xl px-4 py-3',
                        remaining < 0
                            ? 'bg-danger-100 text-danger-600'
                            : 'bg-champagne-100 text-champagne-700',
                    )}
                    aria-live="polite"
                >
                    <span className="text-sm font-medium">
                        {remaining < 0
                            ? t('Over your unallocated money by')
                            : t('Left to allocate')}
                    </span>
                    <span className="text-xl font-semibold tabular-nums">
                        {formatEUR(Math.abs(remaining))}
                    </span>
                </div>

                {step === 1 && (
                    <section
                        aria-labelledby="step-heading"
                        className="grid gap-4"
                    >
                        <div>
                            <h2
                                id="step-heading"
                                className="font-display text-2xl text-navy-900"
                            >
                                {t('Choose a category')}
                            </h2>
                            <p className="mt-1 text-sm text-ink-500">
                                {t(
                                    'Then you will pick the projects in it and how much goes to each.',
                                )}
                            </p>
                        </div>

                        <CategoryStep
                            categories={categories}
                            categoryId={categoryId}
                            onChoose={setCategoryId}
                            selectedIn={selectedIn}
                        />

                        <div className="flex flex-wrap gap-3">
                            <Button
                                type="button"
                                size="lg"
                                className="min-h-12 flex-1 sm:flex-none"
                                disabled={categoryId === null}
                                onClick={() => setStep(2)}
                            >
                                {t('Continue')}
                                <ArrowRight aria-hidden />
                            </Button>
                            {canReview && (
                                <Button
                                    type="button"
                                    size="lg"
                                    variant="outline"
                                    className="min-h-12"
                                    onClick={() => setStep(3)}
                                >
                                    {t('Go to review')}
                                </Button>
                            )}
                        </div>
                    </section>
                )}

                {step === 2 && category && (
                    <section
                        aria-labelledby="step-heading"
                        className="grid gap-4"
                    >
                        <div className="flex items-start gap-3">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ivory-100 text-champagne-700">
                                <CategoryIcon
                                    icon={category.icon}
                                    slug={category.slug}
                                />
                            </span>
                            <div className="min-w-0 flex-1">
                                <h2
                                    id="step-heading"
                                    className="font-display text-2xl text-navy-900"
                                >
                                    {category.name}
                                </h2>
                                <p className="mt-0.5 text-sm text-ink-500">
                                    {t(
                                        'Tick one or more projects and enter how much goes to each.',
                                    )}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className={linkButton}
                            >
                                {t('Change')}
                            </button>
                        </div>

                        <ProjectStep
                            category={category}
                            amounts={amounts}
                            selection={selection}
                            onToggle={toggleProject}
                            onAmount={setAmount}
                            onQuick={quickAmount}
                        />

                        <div className="flex flex-wrap gap-3">
                            <Button
                                type="button"
                                size="lg"
                                className="min-h-12 flex-1 sm:flex-none"
                                disabled={!canReview}
                                onClick={() => setStep(3)}
                            >
                                {t('Continue to review')}
                                <ArrowRight aria-hidden />
                            </Button>
                            <Button
                                type="button"
                                size="lg"
                                variant="outline"
                                className="min-h-12"
                                onClick={() => setStep(1)}
                            >
                                {t('Back')}
                            </Button>
                        </div>
                    </section>
                )}

                {step === 3 && (
                    <section
                        aria-labelledby="step-heading"
                        className="grid gap-4"
                    >
                        <h2
                            id="step-heading"
                            className="font-display text-2xl text-navy-900"
                        >
                            {t('Review and send')}
                        </h2>

                        <ReviewList
                            selection={selection}
                            lookup={lookup}
                            allocatedNow={allocatedNow}
                            remaining={remaining}
                            onRemove={toggleProject}
                        />

                        <button
                            type="button"
                            onClick={() => {
                                setCategoryId(null);
                                setStep(1);
                            }}
                            className={linkButton}
                        >
                            <Plus aria-hidden className="size-4" />
                            {t('Add another category')}
                        </button>

                        <p className="flex gap-2.5 rounded-xl bg-ivory-100 px-4 py-3 text-xs text-ink-700">
                            <Lock
                                aria-hidden
                                className="mt-0.5 size-3.5 shrink-0"
                            />
                            {t(
                                'Once REM confirms an allocation it is locked and can no longer be moved. Until then you can change or withdraw it.',
                            )}
                        </p>

                        {serverError && (
                            <p
                                role="alert"
                                className="rounded-xl bg-danger-100 px-4 py-3 text-sm text-danger-600"
                            >
                                {serverError}
                            </p>
                        )}

                        <div className="flex flex-wrap gap-3">
                            <Button
                                type="button"
                                size="lg"
                                className="min-h-12 flex-1 sm:flex-none"
                                disabled={!canReview || processing}
                                onClick={send}
                            >
                                <Send aria-hidden />
                                {t('Send to REM')}
                            </Button>
                            <Button
                                type="button"
                                size="lg"
                                variant="outline"
                                className="min-h-12"
                                onClick={() => setStep(category ? 2 : 1)}
                            >
                                {t('Back')}
                            </Button>
                        </div>
                    </section>
                )}
            </div>
        </>
    );
}

AllocateGuide.layout = {
    titleKey: 'Allocate money',
} satisfies PageLayoutProps;
