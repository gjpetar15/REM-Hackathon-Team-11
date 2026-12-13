import { Landmark } from 'lucide-react';
import { cn } from '@/lib/utils';

type Props = {
    /** 'light' on navy backgrounds, 'dark' on ivory. */
    tone?: 'light' | 'dark';
    /** Small caps line under the name, e.g. "Private investor portal" (already translated). */
    tagline?: string;
    /** Classes for the name and tagline, e.g. to hide them on narrow phones. */
    wordmarkClassName?: string;
    className?: string;
};

/**
 * Logo slot for REM INVEST (Figma: icon tile, name, tagline). Until the
 * official logo arrives with the GUX brand guidelines this is the icon and a
 * wordmark: replace the tile and name with the logo file and every screen
 * picks it up.
 */
export function RemLogo({
    tone = 'dark',
    tagline,
    wordmarkClassName,
    className,
}: Props) {
    const light = tone === 'light';

    return (
        <span
            className={cn(
                'inline-flex min-w-0 items-center gap-2.5',
                className,
            )}
        >
            <span
                aria-hidden
                className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-lg',
                    light ? 'bg-white/10 ring-1 ring-white/15' : 'bg-navy-900',
                )}
            >
                <Landmark className="size-[1.125rem] text-champagne-500" />
            </span>
            <span
                className={cn('grid min-w-0 leading-none', wordmarkClassName)}
            >
                <span
                    className={cn(
                        'font-display text-base font-semibold tracking-wide whitespace-nowrap',
                        light ? 'text-ivory-50' : 'text-navy-900',
                    )}
                >
                    REM INVEST
                </span>
                {tagline && (
                    <span
                        className={cn(
                            'mt-1 text-[0.5625rem] leading-tight font-semibold tracking-[0.12em] uppercase',
                            light ? 'text-champagne-300' : 'text-champagne-700',
                        )}
                    >
                        {tagline}
                    </span>
                )}
            </span>
        </span>
    );
}
