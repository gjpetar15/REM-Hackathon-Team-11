import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';

/** Matches App\Enums\FigureType on the server. */
export type FigureType = 'actual' | 'historical' | 'target' | 'simulated';

/**
 * English source text; the Macedonian is in lang/mk.json. "simulated" figures
 * are projections, so they read as "Estimated" (FigureType::label()).
 */
export const figureTypeLabels: Record<FigureType, string> = {
    actual: 'Actual',
    historical: 'Historical',
    target: 'Target',
    simulated: 'Estimated',
};

const styles: Record<FigureType, string> = {
    actual: 'border-navy-100 bg-navy-100 text-navy-800',
    historical: 'border-champagne-300 bg-champagne-100 text-champagne-700',
    target: 'border-line-strong bg-ivory-100 text-ink-700',
    simulated: 'border-dashed border-line-strong bg-card text-ink-700',
};

type Props = {
    type: FigureType;
    className?: string;
};

/**
 * Every financial figure says what kind of number it is (brief §03, §06).
 * Put it right next to the figure it describes:
 *
 *   <span>{formatPercent(category.historical_return_pct)}</span>
 *   <FigureLabel type={category.return_figure_type} />
 *
 * See /styleguide for all four variants.
 */
export function FigureLabel({ type, className }: Props) {
    const { t } = useTranslation();

    return (
        <span
            data-figure-type={type}
            className={cn(
                'inline-flex items-center rounded-full border px-2 py-0.5 text-[0.6875rem] leading-4 font-semibold tracking-wide uppercase',
                styles[type],
                className,
            )}
        >
            {t(figureTypeLabels[type])}
        </span>
    );
}
