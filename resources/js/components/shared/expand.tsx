import { useState } from 'react';
import type { ReactNode } from 'react';
import { motionAllowed } from '@/lib/motion';

type Props = {
    open: boolean;
    /** For the trigger's aria-controls. */
    id?: string;
    className?: string;
    children: ReactNode;
};

/**
 * Content under a toggle (a category's projects, filters) that slides open
 * and closed instead of jumping (.expand in app.css). It is only in the page
 * while open or closing.
 *
 *   <button aria-expanded={open} aria-controls="filters">…</button>
 *   <Expand open={open} id="filters">…</Expand>
 */
export function Expand({ open, id, className, children }: Props) {
    const [rendered, setRendered] = useState(open);
    const [wasOpen, setWasOpen] = useState(open);

    // Follow the prop while rendering (no effect, no extra frame).
    if (open !== wasOpen) {
        setWasOpen(open);

        if (open || !motionAllowed()) {
            setRendered(open);
        }
    }

    if (!rendered) {
        return null;
    }

    return (
        <div
            id={id}
            data-state={open ? 'open' : 'closed'}
            className="expand"
            onAnimationEnd={(event) => {
                if (event.target === event.currentTarget && !open) {
                    setRendered(false);
                }
            }}
        >
            {/* Padding and borders go one level in, so the box can close to 0. */}
            <div className="expand-content">
                <div className={className}>{children}</div>
            </div>
        </div>
    );
}
