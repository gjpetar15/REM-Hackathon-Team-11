import { CategoryIcon } from '@/components/shared/category-icon';
import { FigureLabel } from '@/components/shared/figure-label';
import { Checkbox } from '@/components/ui/checkbox';
import { useFormat } from '@/hooks/use-format';
import { clampPercent, SLIDER_STEP } from '@/lib/allocation';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { InvestmentCategory } from './types';

type Props = {
    category: InvestmentCategory;
    /** null when the category is not part of the plan. */
    percent: number | null;
    amountEur: number | null;
    onToggle: (selected: boolean) => void;
    onPercentChange: (percent: number) => void;
    disabled?: boolean;
};

/**
 * One category of the plan (Figma "Category allocation card"): tick it, then
 * set its share with the slider (5% steps) or the number field (1% steps).
 */
export function CategoryAllocationCard({
    category,
    percent,
    amountEur,
    onToggle,
    onPercentChange,
    disabled,
}: Props) {
    const { t } = useTranslation();
    const { formatEUR, formatPercent } = useFormat();
    const selected = percent !== null;
    const checkboxId = `category-${category.id}`;
    const share = percent ?? 0;

    return (
        <article
            data-selected={selected}
            className={cn(
                'rounded-2xl border bg-card p-4 transition-colors',
                selected
                    ? 'border-emerald-600 ring-1 ring-emerald-600/15'
                    : 'border-line',
            )}
        >
            <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-ivory-100 text-navy-800">
                    <CategoryIcon icon={category.icon} slug={category.slug} />
                </span>

                <div className="min-w-0 flex-1">
                    <label
                        htmlFor={checkboxId}
                        className="block cursor-pointer leading-snug font-semibold text-navy-900"
                    >
                        {category.name}
                    </label>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
                        <span className="text-ink-500">
                            {t('Historical return')}
                        </span>
                        <span className="font-semibold text-emerald-700 tabular-nums">
                            {formatPercent(category.historicalReturnPct)}
                        </span>
                        <FigureLabel type={category.returnFigureType} />
                    </p>
                </div>

                <Checkbox
                    id={checkboxId}
                    checked={selected}
                    disabled={disabled}
                    onCheckedChange={(checked) => onToggle(checked === true)}
                    className="mt-1 size-6 rounded-[6px] border-line-strong bg-white data-[state=checked]:border-emerald-600 data-[state=checked]:bg-emerald-600"
                />
            </div>

            {selected && (
                <div className="mt-4 grid gap-2">
                    <div className="flex items-baseline justify-between gap-3 text-[13px]">
                        <span className="text-ink-500">{t('Allocation')}</span>
                        <span className="font-semibold text-navy-900 tabular-nums">
                            {formatEUR(amountEur)}
                        </span>
                    </div>

                    <div className="flex items-center gap-3">
                        <input
                            type="range"
                            min={0}
                            max={100}
                            step={SLIDER_STEP}
                            value={share}
                            disabled={disabled}
                            onChange={(event) =>
                                onPercentChange(Number(event.target.value))
                            }
                            aria-label={t('Share for :category', {
                                category: category.name,
                            })}
                            className="h-11 min-w-0 flex-1 cursor-pointer accent-navy-900"
                        />
                        <div className="relative w-20 shrink-0">
                            <input
                                type="number"
                                inputMode="numeric"
                                min={0}
                                max={100}
                                step={1}
                                value={share}
                                disabled={disabled}
                                onChange={(event) =>
                                    onPercentChange(
                                        clampPercent(
                                            event.target.value === ''
                                                ? 0
                                                : Number(event.target.value),
                                        ),
                                    )
                                }
                                aria-label={t('Percentage for :category', {
                                    category: category.name,
                                })}
                                className="h-11 w-full rounded-xl border border-line bg-white pr-7 pl-3 text-right text-base font-semibold text-navy-900 tabular-nums focus-visible:border-champagne-500 focus-visible:ring-2 focus-visible:ring-champagne-500/25 focus-visible:outline-none"
                            />
                            <span
                                aria-hidden
                                className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-ink-500"
                            >
                                %
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </article>
    );
}
