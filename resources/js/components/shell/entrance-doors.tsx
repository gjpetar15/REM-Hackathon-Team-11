import { useEffect, useEffectEvent, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
    REM_LOGO_PATH,
    REM_LOGO_VIEWBOX,
} from '@/components/shell/rem-logo-mark';
import { revealNow } from '@/lib/motion';

/** When the page behind the doors comes into view, in ms (resources/css/entrance.css). */
export const ENTRANCE_REVEAL_MS = 1650;

/** Longest the scene stays, in case its last animation never reports back. */
const ENTRANCE_MAX_MS = 3200;

function DoorLeaf({ side }: { side: 'left' | 'right' }) {
    return (
        <div className={`entrance-leaf entrance-leaf--${side}`}>
            <div className="entrance-leaf-face">
                <div className="entrance-panel entrance-panel--upper" />
                <div className="entrance-panel entrance-panel--lower" />
                <div className="entrance-pull-shadow" />
                <div className="entrance-leaf-sheen" />
                <div className="entrance-leaf-shade" />
                <div className="entrance-leaf-rim" />
            </div>
            <div className="entrance-pull">
                <div className="entrance-pull-post entrance-pull-post--top" />
                <div className="entrance-pull-post entrance-pull-post--bottom" />
                <div className="entrance-pull-bar" />
            </div>
        </div>
    );
}

/**
 * Plays once right after signing in (the server flashes "entrance"): REM's
 * doors open and the portal comes into view behind them. Purely decorative,
 * hidden from assistive technology; a click, tap, scroll or key press skips
 * it. Not rendered at all when reduced motion is asked for (ShellMain).
 */
export function EntranceDoors({ onDone }: { onDone: () => void }) {
    const rootRef = useRef<HTMLDivElement>(null);
    const finish = useEffectEvent(onDone);

    useEffect(() => {
        const root = rootRef.current;

        if (!root) {
            return;
        }

        let leaving = false;

        const skip = () => {
            if (leaving) {
                return;
            }

            leaving = true;
            revealNow();

            const opacity = getComputedStyle(root).opacity;
            root.style.animation = 'none';
            root.animate([{ opacity }, { opacity: 0 }], {
                duration: 280,
                easing: 'ease-out',
                fill: 'forwards',
            }).onfinish = () => finish();
        };

        const ended = (event: AnimationEvent) => {
            if (
                event.target === root &&
                event.animationName === 'entrance-out'
            ) {
                finish();
            }
        };

        const timer = window.setTimeout(() => finish(), ENTRANCE_MAX_MS);
        root.addEventListener('animationend', ended);
        root.addEventListener('pointerdown', skip);
        window.addEventListener('keydown', skip);
        window.addEventListener('wheel', skip, { passive: true });
        window.addEventListener('touchstart', skip, { passive: true });

        return () => {
            window.clearTimeout(timer);
            root.removeEventListener('animationend', ended);
            root.removeEventListener('pointerdown', skip);
            window.removeEventListener('keydown', skip);
            window.removeEventListener('wheel', skip);
            window.removeEventListener('touchstart', skip);
        };
    }, []);

    return createPortal(
        <div ref={rootRef} className="entrance" aria-hidden="true">
            <div className="entrance-scene">
                <div className="entrance-wall" />
                <div className="entrance-floor" />
                <div className="entrance-underglow" />
                <div className="entrance-spill" />

                <svg className="entrance-sign" viewBox={REM_LOGO_VIEWBOX}>
                    <defs>
                        <linearGradient
                            id="entrance-brass"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop offset="0" stopColor="#f6e7c4" />
                            <stop offset="0.38" stopColor="#c6a66b" />
                            <stop offset="0.62" stopColor="#8c6a32" />
                            <stop offset="0.85" stopColor="#d9bf8a" />
                            <stop offset="1" stopColor="#a8864d" />
                        </linearGradient>
                    </defs>
                    <path
                        fillRule="evenodd"
                        fill="url(#entrance-brass)"
                        d={REM_LOGO_PATH}
                    />
                </svg>

                <div className="entrance-doorway">
                    <div className="entrance-room" />
                    <div className="entrance-jamb entrance-jamb--top" />
                    <div className="entrance-jamb entrance-jamb--left" />
                    <div className="entrance-jamb entrance-jamb--right" />
                    <div className="entrance-jamb entrance-jamb--bottom" />
                    <DoorLeaf side="left" />
                    <DoorLeaf side="right" />
                    <div className="entrance-seam" />
                </div>

                <div className="entrance-casing" />
                <div className="entrance-bloom" />
            </div>
        </div>,
        document.body,
    );
}
