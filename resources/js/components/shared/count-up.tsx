import { useLayoutEffect, useRef } from 'react';
import { motionAllowed, revealStartsAt } from '@/lib/motion';

type Props = {
    value: number;
    /** Formats every step, e.g. formatEUR; whole numbers get integer steps. */
    format: (value: number) => string;
    /** Count in whole steps (counts of projects), not cents. */
    integer?: boolean;
    duration?: number;
};

/**
 * A key figure that counts up from zero when the page opens (and from its
 * old value when it changes). Screen readers get the final value only.
 *
 *   <CountUp value={balance.paidEur} format={formatEUR} />
 */
export function CountUp({
    value,
    format,
    integer = false,
    duration = 1100,
}: Props) {
    const ref = useRef<HTMLSpanElement>(null);
    const shown = useRef(0);
    const formatRef = useRef(format);
    const text = format(value);

    useLayoutEffect(() => {
        formatRef.current = format;
    });

    useLayoutEffect(() => {
        const node = ref.current;

        if (!node) {
            return;
        }

        // Remembers what is on screen, so a new value counts on from there.
        const paint = (current: number) => {
            shown.current = current;
            node.textContent = formatRef.current(
                integer ? Math.round(current) : current,
            );
        };
        const from = shown.current;

        if (!motionAllowed() || from === value) {
            paint(value);

            return;
        }

        const mountedAt = performance.now();
        let frame = 0;

        const tick = (now: number) => {
            // Waits for the entrance doors; revealNow() moves this forward.
            const start = Math.max(mountedAt, revealStartsAt()) + 120;
            const progress = Math.min(1, Math.max(0, (now - start) / duration));
            const eased = 1 - (1 - progress) ** 4;
            paint(progress < 1 ? from + (value - from) * eased : value);

            if (progress < 1) {
                frame = requestAnimationFrame(tick);
            }
        };

        paint(from);
        frame = requestAnimationFrame(tick);

        return () => cancelAnimationFrame(frame);
    }, [value, text, integer, duration]);

    return (
        <>
            <span className="sr-only">{text}</span>
            <span ref={ref} aria-hidden />
        </>
    );
}
