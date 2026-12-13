import { usePage } from '@inertiajs/react';
import type { ComponentProps } from 'react';
import { useLayoutEffect, useRef, useState } from 'react';
import {
    ENTRANCE_REVEAL_MS,
    EntranceDoors,
} from '@/components/shell/entrance-doors';
import {
    motionAllowed,
    revealTargets,
    scheduleReveal,
    staggerIn,
} from '@/lib/motion';

/**
 * The <main> of every layout. When a page opens, its sections rise in one
 * after the other; right after signing in the entrance doors play first and
 * the sections follow as the doors open. Filters, tabs and form posts that
 * stay on the same page don't replay it.
 */
export function ShellMain({ children, ...props }: ComponentProps<'main'>) {
    const ref = useRef<HTMLElement>(null);
    const { flash, component, url } = usePage();
    const [entrance, setEntrance] = useState(() => {
        const play = flash.entrance === true && motionAllowed();

        // During render, before the page's own effects ask when to start.
        if (play) {
            scheduleReveal(ENTRANCE_REVEAL_MS);
        }

        return play;
    });
    const page = `${component} ${url.split('?')[0]}`;

    useLayoutEffect(() => {
        if (!ref.current) {
            return;
        }

        const animations = staggerIn(revealTargets(ref.current));

        return () => animations.forEach((animation) => animation.cancel());
    }, [page]);

    return (
        <main ref={ref} {...props}>
            {children}
            {entrance && <EntranceDoors onDone={() => setEntrance(false)} />}
        </main>
    );
}
