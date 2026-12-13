import { cn } from '@/lib/utils';

type Props = {
    id?: string;
    /** The euros on this project now. */
    value: number;
    /** Right end of the track: all the money the investor can allocate. */
    max: number;
    /** The most this project can take now (its own amount + what is left). */
    reachable: number;
    step: number;
    label: string;
    /** Read out by screen readers instead of the raw number, e.g. "€30,000". */
    valueText: string;
    onChange: (value: number) => void;
    className?: string;
};

const percentOf = (value: number, max: number) =>
    max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;

/**
 * Euro slider for one project of the allocation screen. The track shows
 * three zones: the amount on this project (dark green), what it could still
 * take (light green) and money already placed elsewhere (grey). Dragging past
 * the light zone stops at the most the project can take.
 */
export function AmountSlider({
    id,
    value,
    max,
    reachable,
    step,
    label,
    valueText,
    onChange,
    className,
}: Props) {
    const filled = percentOf(value, max);
    const limit = Math.max(filled, percentOf(reachable, max));

    return (
        <div className={cn('relative flex h-11 items-center', className)}>
            {/* Inset by the thumb's radius so the fill ends under its centre. */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-x-2.5 h-2 rounded-full"
                style={{
                    background: `linear-gradient(to right, var(--color-emerald-600) 0 ${filled}%, var(--color-emerald-100) ${filled}% ${limit}%, var(--color-ivory-200) ${limit}% 100%)`,
                }}
            />
            <input
                id={id}
                type="range"
                min={0}
                max={max}
                step={step}
                value={Math.min(value, max)}
                onChange={(event) =>
                    onChange(Math.min(Number(event.target.value), reachable))
                }
                aria-label={label}
                aria-valuetext={valueText}
                className={cn(
                    'relative h-11 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none',
                    '[&::-webkit-slider-runnable-track]:h-11 [&::-webkit-slider-runnable-track]:bg-transparent',
                    '[&::-webkit-slider-thumb]:mt-3 [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-emerald-700 [&::-webkit-slider-thumb]:shadow-md',
                    '[&::-moz-range-track]:bg-transparent',
                    '[&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-emerald-700 [&::-moz-range-thumb]:shadow-md',
                    '[&:focus-visible::-webkit-slider-thumb]:ring-4 [&:focus-visible::-webkit-slider-thumb]:ring-champagne-500/40',
                    '[&:focus-visible::-moz-range-thumb]:ring-4 [&:focus-visible::-moz-range-thumb]:ring-champagne-500/40',
                )}
            />
        </div>
    );
}

/** A round slider step: about 100 stops across the money to allocate (1, 2 or 5 × 10ⁿ). */
export function sliderStep(total: number): number {
    const raw = total / 100;

    if (raw <= 1) {
        return 1;
    }

    const magnitude = 10 ** Math.floor(Math.log10(raw));
    const normalized = raw / magnitude;

    return (normalized < 2 ? 1 : normalized < 5 ? 2 : 5) * magnitude;
}
