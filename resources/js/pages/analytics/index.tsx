import { Head, Link } from '@inertiajs/react';
import { ChartNoAxesCombined, CircleHelp } from 'lucide-react';
import { Disclaimer } from '@/components/shared/disclaimer';
import { SectionCard } from '@/components/dashboard/section-card';
import { CategoryIcon } from '@/components/shared/category-icon';
import { FigureLabel, type FigureType } from '@/components/shared/figure-label';
import { Button } from '@/components/ui/button';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { allocate } from '@/routes/investments';
import { growRef } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { AnalyticsCategory, AnalyticsProps } from '@/types/analytics';
import type { PageLayoutProps } from '@/types';

const figureTypes: FigureType[] = [
    'actual',
    'historical',
    'target',
    'simulated',
];

const figureDescriptions: Record<FigureType, string> = {
    actual: 'Actual figures are realised results from completed projects.',
    historical:
        'Historical figures describe past performance; they are not a forecast.',
    target: 'Target figures are objectives, not realised results.',
    simulated:
        'Estimated figures are projections based on current assumptions, not realised results.',
};

function CategoryReturn({
    category,
    highestReturn,
}: {
    category: AnalyticsCategory;
    highestReturn: number;
}) {
    const { t } = useTranslation();
    const { formatPercent } = useFormat();
    const value = category.historicalReturnPct;

    return (
        <li
            className={cn(
                'rounded-xl border p-4 transition-none',
                category.selected
                    ? 'border-champagne-300 bg-champagne-100'
                    : 'border-line bg-ivory-50 text-ink-500 opacity-70',
            )}
        >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <CategoryIcon
                    icon={category.icon}
                    slug={category.slug}
                    className={cn(
                        'size-5 shrink-0',
                        category.selected ? 'text-navy-700' : 'text-ink-400',
                    )}
                />
                <span
                    className={cn(
                        'min-w-0 flex-1 text-sm font-medium',
                        category.selected ? 'text-navy-900' : 'text-ink-500',
                    )}
                >
                    {category.name}
                </span>
                {category.selected && (
                    <span className="rounded-full bg-white px-2 py-1 text-xs font-medium text-champagne-700">
                        {t('You invest here')}
                    </span>
                )}
                <span className="inline-flex items-center gap-2">
                    <span
                        className={cn(
                            'text-sm font-semibold tabular-nums',
                            value === null
                                ? 'text-ink-500'
                                : value >= 0
                                  ? 'text-emerald-700'
                                  : 'text-danger-600',
                        )}
                    >
                        {value === null
                            ? t('Not available')
                            : formatPercent(value)}
                    </span>
                    <FigureLabel type={category.figureType} />
                </span>
            </div>
            <div
                className="mt-3 h-2 overflow-hidden rounded-full bg-ivory-200"
                role="img"
                aria-label={
                    value === null
                        ? t(
                              'No historical return is available for :category.',
                              {
                                  category: category.name,
                              },
                          )
                        : t(':category historical return: :return.', {
                              category: category.name,
                              return: formatPercent(value),
                          })
                }
            >
                <div
                    ref={growRef}
                    aria-hidden
                    className={cn(
                        'h-full rounded-full',
                        value === null
                            ? 'bg-ink-400'
                            : value >= 0
                              ? 'bg-champagne-500'
                              : 'bg-danger-600',
                    )}
                    style={{
                        width: `${value === null ? 0 : (Math.abs(value) / highestReturn) * 100}%`,
                    }}
                />
            </div>
            {category.returnPeriodLabel && (
                <p className="mt-2 text-xs text-ink-500">
                    {t('Return period')}: {category.returnPeriodLabel}
                </p>
            )}
        </li>
    );
}

export default function AnalyticsIndex({
    categories,
    portfolio: plan,
}: AnalyticsProps) {
    const { t } = useTranslation();
    const { formatPercent } = useFormat();
    const highestReturn = Math.max(
        ...categories.map((category) =>
            Math.abs(category.historicalReturnPct ?? 0),
        ),
        1,
    );

    return (
        <>
            <Head title={t('Analytics')} />

            <div className="grid grid-cols-1 gap-4 md:gap-6">
                <section
                    aria-labelledby="weighted-return-heading"
                    className="rounded-2xl border border-line bg-card p-5 md:p-6"
                >
                    <div className="flex items-start gap-3">
                        <div className="rounded-xl bg-champagne-100 p-2 text-champagne-700">
                            <ChartNoAxesCombined
                                aria-hidden
                                className="size-5"
                            />
                        </div>
                        <div className="min-w-0 flex-1">
                            <h2
                                id="weighted-return-heading"
                                className="text-base font-semibold text-navy-900"
                            >
                                {t('Average return of selected categories')}
                            </h2>
                            {plan === null ? (
                                <div className="mt-3">
                                    <p className="text-sm text-ink-500">
                                        {t(
                                            'Allocate money to projects to see the weighted illustrative return.',
                                        )}
                                    </p>
                                    <Button
                                        asChild
                                        variant="outline"
                                        className="mt-3"
                                    >
                                        <Link href={allocate()}>
                                            {t('Allocate money')}
                                        </Link>
                                    </Button>
                                </div>
                            ) : plan.weightedReturnPct === null ? (
                                <p className="mt-3 text-sm text-ink-500">
                                    {t(
                                        'A weighted return is not available for the current allocation.',
                                    )}
                                </p>
                            ) : (
                                <div className="mt-3 flex flex-wrap items-center gap-3">
                                    <span className="text-3xl font-semibold tracking-tight text-navy-900 tabular-nums">
                                        {formatPercent(plan.weightedReturnPct)}
                                    </span>
                                    <FigureLabel type={plan.returnFigureType} />
                                </div>
                            )}
                            {plan !== null && (
                                <p className="mt-2 text-sm text-ink-500">
                                    {t(
                                        'Weighted by the money you allocated; not a forecast.',
                                    )}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                <SectionCard
                    id="historical-returns-heading"
                    title={t('Historical returns by category')}
                >
                    {categories.length === 0 ? (
                        <p className="text-sm text-ink-500">
                            {t('No active categories are available.')}
                        </p>
                    ) : (
                        <ul className="grid grid-cols-1 gap-3">
                            {categories.map((category) => (
                                <CategoryReturn
                                    key={category.id}
                                    category={category}
                                    highestReturn={highestReturn}
                                />
                            ))}
                        </ul>
                    )}
                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-500">
                        <span className="inline-flex items-center gap-2">
                            <span className="size-2.5 rounded-full bg-champagne-500" />
                            {t('Categories you invest in')}
                        </span>
                        <span className="inline-flex items-center gap-2">
                            <span className="size-2.5 rounded-full bg-ivory-200" />
                            {t('Other active categories')}
                        </span>
                    </div>
                </SectionCard>

                <section
                    aria-labelledby="analytics-insights-heading"
                    className="grid grid-cols-1 gap-4 md:grid-cols-2"
                >
                    <h2 id="analytics-insights-heading" className="sr-only">
                        {t('Investment insights')}
                    </h2>
                    <article className="rounded-2xl border border-line bg-card p-5">
                        <div className="flex items-center gap-2 text-navy-800">
                            <CircleHelp aria-hidden className="size-4" />
                            <h3 className="text-sm font-semibold">
                                {t('Renovation returns')}
                            </h3>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-ink-700">
                            {t(
                                'Renovation outcomes depend on purchase price, renovation costs and how long it takes to sell.',
                            )}
                        </p>
                    </article>
                    <article className="rounded-2xl border border-line bg-card p-5">
                        <div className="flex items-center gap-2 text-navy-800">
                            <CircleHelp aria-hidden className="size-4" />
                            <h3 className="text-sm font-semibold">
                                {t('Diversification')}
                            </h3>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-ink-700">
                            {t(
                                'Diversification can reduce concentration in one category, but it does not remove investment risk.',
                            )}
                        </p>
                    </article>
                </section>

                <SectionCard
                    id="figure-legend-heading"
                    title={t('Understanding the figures')}
                >
                    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {figureTypes.map((type) => (
                            <li key={type} className="flex items-start gap-3">
                                <FigureLabel type={type} />
                                <p className="text-sm leading-5 text-ink-700">
                                    {t(figureDescriptions[type])}
                                </p>
                            </li>
                        ))}
                    </ul>
                </SectionCard>

                <Disclaimer />
            </div>
        </>
    );
}

AnalyticsIndex.layout = {
    titleKey: 'Analytics',
} satisfies PageLayoutProps;
