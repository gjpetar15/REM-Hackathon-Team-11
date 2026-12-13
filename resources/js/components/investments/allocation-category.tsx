import { ChevronDown } from 'lucide-react';
import { AmountSlider } from '@/components/investments/amount-slider';
import { CategoryIcon } from '@/components/shared/category-icon';
import { Input } from '@/components/ui/input';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type {
    AllocatableCategory,
    AllocatableProject,
} from '@/types/investments';

/** What the screen knows about one project's amount. */
export type ProjectAmount = {
    /** As typed or set by the slider. */
    text: string;
    /** Parsed euros, null when the text is not a number. */
    amount: number | null;
    invalid: boolean;
};

type Shared = {
    /** All the money the investor can allocate (the slider's scale). */
    unallocatedEur: number;
    /** Money not placed on any project yet (negative when over). */
    remaining: number;
    step: number;
    scaleMax: number;
    amountFor: (projectId: number) => ProjectAmount;
    onText: (projectId: number, text: string) => void;
    onSlide: (projectId: number, value: number) => void;
    onRest: (projectId: number) => void;
};

type CategoryProps = Shared & {
    category: AllocatableCategory;
    open: boolean;
    onToggle: () => void;
    /** Euros on this category's projects. */
    total: number;
    highlightedProjectId: number | null;
};

const round2 = (value: number) => Math.round(value * 100) / 100;

/** The euros already placed in a category, next to its name. */
const chip =
    'inline-block w-fit rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700 tabular-nums';

function ProjectRow({
    project,
    highlighted,
    unallocatedEur,
    remaining,
    step,
    scaleMax,
    amountFor,
    onText,
    onSlide,
    onRest,
}: Shared & { project: AllocatableProject; highlighted: boolean }) {
    const { t } = useTranslation();
    const { formatEUR, formatPercent } = useFormat();
    const { text, amount, invalid } = amountFor(project.id);
    const own = amount ?? 0;
    const reachable = Math.max(0, round2(own + remaining));
    const selected = own > 0;
    const inputId = `amount-${project.id}`;
    const meta = [
        project.location,
        project.targetReturnPct !== null
            ? `${t('target return')} ${formatPercent(project.targetReturnPct)}`
            : null,
    ]
        .filter(Boolean)
        .join(' · ');

    return (
        <li
            id={`project-${project.id}`}
            className={cn(
                'grid scroll-mt-24 gap-1 rounded-xl border bg-card px-4 pt-3.5 pb-3 transition-colors',
                selected
                    ? 'border-emerald-600 ring-1 ring-emerald-600/20'
                    : highlighted
                      ? 'border-champagne-500'
                      : 'border-line',
            )}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <label
                        htmlFor={inputId}
                        className="block leading-snug font-semibold text-ink-900"
                    >
                        {project.name}
                    </label>
                    {meta && (
                        <p className="mt-0.5 text-xs text-ink-500">{meta}</p>
                    )}
                </div>
                <div className="relative w-32 shrink-0">
                    <span
                        aria-hidden
                        className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-ink-500"
                    >
                        €
                    </span>
                    <Input
                        id={inputId}
                        inputMode="decimal"
                        autoComplete="off"
                        placeholder="0"
                        value={text}
                        onChange={(event) =>
                            onText(project.id, event.target.value)
                        }
                        aria-invalid={invalid || undefined}
                        aria-describedby={
                            invalid ? `${inputId}-error` : undefined
                        }
                        className="h-11 pl-7 text-right text-base font-semibold tabular-nums"
                    />
                </div>
            </div>

            <AmountSlider
                value={own}
                max={scaleMax}
                reachable={reachable}
                step={step}
                label={t('Amount for :project', { project: project.name })}
                valueText={formatEUR(own)}
                onChange={(value) => onSlide(project.id, value)}
            />

            <div className="flex min-h-8 items-center justify-between gap-3 text-xs">
                <span className="text-ink-500 tabular-nums">
                    {selected
                        ? t(':percent of your money', {
                              percent: formatPercent(
                                  (own / unallocatedEur) * 100,
                                  { decimals: 0, signed: false },
                              ),
                          })
                        : t('Move the slider or type an amount.')}
                </span>
                {reachable > own && (
                    <button
                        type="button"
                        onClick={() => onRest(project.id)}
                        className="min-h-8 shrink-0 rounded-full px-2 font-medium text-champagne-700 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                        {t('All remaining')}
                    </button>
                )}
            </div>

            {invalid && (
                <p id={`${inputId}-error`} className="text-xs text-danger-600">
                    {t('Enter an amount of at least €1.')}
                </p>
            )}
        </li>
    );
}

/**
 * One category of the allocation screen: a button that opens its projects
 * (the "subcategories") underneath, each with a euro slider.
 */
export function AllocationCategory({
    category,
    open,
    onToggle,
    total,
    highlightedProjectId,
    ...shared
}: CategoryProps) {
    const { t } = useTranslation();
    const { formatEUR, formatPercent } = useFormat();
    const panelId = `category-${category.id}-projects`;
    const count = category.projects.length;

    return (
        <li
            className={cn(
                'overflow-hidden rounded-2xl border bg-card transition-colors',
                open || total > 0 ? 'border-line-strong' : 'border-line',
            )}
        >
            <h2>
                <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={onToggle}
                    className="flex min-h-16 w-full items-center gap-3 p-4 text-left transition-colors hover:bg-ivory-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
                >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ivory-100 text-champagne-700">
                        <CategoryIcon
                            icon={category.icon}
                            slug={category.slug}
                        />
                    </span>
                    <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-ink-900">
                            {category.name}
                        </span>
                        <span className="block text-xs text-ink-500">
                            {count === 1
                                ? t(':count open project', { count })
                                : t(':count open projects', { count })}
                            {category.historicalReturnPct !== null &&
                                ` · ${t('historical return')} ${formatPercent(category.historicalReturnPct)}`}
                        </span>
                        {/* Phones: under the text, so the name keeps the width. */}
                        {total > 0 && (
                            <span className={cn(chip, 'mt-1.5 sm:hidden')}>
                                {formatEUR(total)}
                            </span>
                        )}
                    </span>
                    {total > 0 && (
                        <span
                            className={cn(
                                chip,
                                'hidden shrink-0 sm:inline-block',
                            )}
                        >
                            {formatEUR(total)}
                        </span>
                    )}
                    <ChevronDown
                        aria-hidden
                        className={cn(
                            'size-5 shrink-0 text-ink-500 transition-transform',
                            open && 'rotate-180',
                        )}
                    />
                </button>
            </h2>

            {open && (
                <div
                    id={panelId}
                    className="border-t border-line bg-ivory-50 p-3 sm:p-4"
                >
                    <ul className="grid gap-3">
                        {category.projects.map((project) => (
                            <ProjectRow
                                key={project.id}
                                project={project}
                                highlighted={
                                    project.id === highlightedProjectId
                                }
                                {...shared}
                            />
                        ))}
                    </ul>
                </div>
            )}
        </li>
    );
}
