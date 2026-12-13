/**
 * Motion helpers shared by the shell and the pages: the staggered reveal of
 * a page's sections, bars that grow and figures that count up, all timed
 * after the entrance doors (EntranceDoors) when someone has just signed in.
 *
 * Everything here is skipped for people who ask for reduced motion.
 */

export const EASE_OUT = 'cubic-bezier(0.2, 0.75, 0.25, 1)';

export function motionAllowed(): boolean {
    return (
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        typeof Element.prototype.animate === 'function' &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
}

/** When the page behind the entrance doors comes into view (performance.now()). */
let revealAt = 0;

/** Animations waiting for that moment, moved forward when the entrance is skipped. */
const waiting = new Set<Animation>();

/** Called by the shell when the entrance plays: the page shows `afterMs` from now. */
export function scheduleReveal(afterMs: number): void {
    revealAt = performance.now() + afterMs;
}

/** The moment the page is in view, in performance.now() time (0 when it already is). */
export function revealStartsAt(): number {
    return revealAt;
}

/** Milliseconds until the page is in view: 0, or the rest of the entrance. */
export function revealDelay(): number {
    return typeof performance === 'undefined'
        ? 0
        : Math.max(0, revealAt - performance.now());
}

/** The entrance was skipped: everything waiting for it starts now, in the same order. */
export function revealNow(): void {
    const shift = revealDelay();
    revealAt = 0;

    if (shift <= 0) {
        return;
    }

    for (const animation of waiting) {
        animation.currentTime = Number(animation.currentTime ?? 0) + shift;
    }
}

type AnimateOptions = {
    delay?: number;
    duration?: number;
    easing?: string;
};

/**
 * Runs keyframes once the page is in view. The element keeps the first
 * keyframe while it waits, then returns to its own styles.
 */
export function animateIn(
    element: Element,
    keyframes: Keyframe[],
    { delay = 0, duration = 520, easing = EASE_OUT }: AnimateOptions = {},
): Animation | null {
    if (!motionAllowed()) {
        return null;
    }

    const animation = element.animate(keyframes, {
        duration,
        delay: revealDelay() + delay,
        easing,
        fill: 'backwards',
    });
    const forget = () => waiting.delete(animation);
    waiting.add(animation);
    animation.addEventListener('finish', forget);
    animation.addEventListener('cancel', forget);

    return animation;
}

type StaggerOptions = AnimateOptions & {
    /** Between two elements. */
    step?: number;
    /** Elements after this one start together, so long lists don't drag. */
    maxSteps?: number;
    /** How far each element rises, in px. */
    distance?: number;
};

/** Fades and lifts the elements in one after the other. */
export function staggerIn(
    elements: Element[],
    {
        delay = 0,
        step = 55,
        maxSteps = 10,
        distance = 14,
        ...options
    }: StaggerOptions = {},
): Animation[] {
    return elements.flatMap(
        (element, index) =>
            animateIn(
                element,
                [
                    { opacity: 0, transform: `translateY(${distance}px)` },
                    { opacity: 1, transform: 'none' },
                ],
                {
                    ...options,
                    delay: delay + Math.min(index, maxSteps) * step,
                },
            ) ?? [],
    );
}

/** A bar that fills from the left (clip-path, so the layout never moves). */
export function growIn(
    element: Element,
    options: AnimateOptions = {},
): Animation | null {
    return animateIn(
        element,
        [
            { clipPath: 'inset(0 100% 0 0 round 999px)' },
            { clipPath: 'inset(0 0 0 0 round 999px)' },
        ],
        { delay: 150, duration: 1000, ...options },
    );
}

const NEVER_SPLIT = new Set(['TABLE', 'THEAD', 'TBODY', 'TR']);

/**
 * A plain layout box (no background, border or shadow) is split into its
 * children, so a page's grid of cards animates card by card while a card
 * itself moves in one piece.
 */
function isPlainWrapper(element: HTMLElement): boolean {
    if (
        element.children.length === 0 ||
        NEVER_SPLIT.has(element.tagName) ||
        element.dataset.reveal === 'self'
    ) {
        return false;
    }

    const style = getComputedStyle(element);

    return (
        !style.display.startsWith('inline') &&
        !style.display.startsWith('table') &&
        style.backgroundImage === 'none' &&
        (style.backgroundColor === 'rgba(0, 0, 0, 0)' ||
            style.backgroundColor === 'transparent') &&
        style.borderTopWidth === '0px' &&
        style.borderBottomWidth === '0px' &&
        style.boxShadow === 'none'
    );
}

/** The sections of a page, looking through at most `maxDepth` plain wrappers. */
export function revealTargets(root: Element, maxDepth = 3): HTMLElement[] {
    const targets: HTMLElement[] = [];

    const visit = (parent: Element, depth: number) => {
        for (const child of Array.from(parent.children)) {
            if (!(child instanceof HTMLElement)) {
                continue;
            }

            if (child.getClientRects().length === 0) {
                // display: contents has no box of its own, its children do.
                if (getComputedStyle(child).display === 'contents') {
                    visit(child, depth);
                }

                continue;
            }

            if (depth < maxDepth && isPlainWrapper(child)) {
                visit(child, depth + 1);
            } else {
                targets.push(child);
            }
        }
    };

    visit(root, 0);

    return targets;
}

/**
 * Ref callback for a bar that fills from the left when it first appears:
 *
 *   <div ref={growRef} className="h-full bg-emerald-600" style={{ width }} />
 */
export function growRef(element: HTMLElement | null): (() => void) | undefined {
    if (!element) {
        return undefined;
    }

    const animation = growIn(element);

    return () => animation?.cancel();
}
