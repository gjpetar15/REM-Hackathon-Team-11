import { cn } from '@/lib/utils';

type Props = {
    /** 'light' on navy backgrounds, 'dark' on ivory. */
    tone?: 'light' | 'dark';
    className?: string;
};

/**
 * Logo slot for REM INVEST. Until the official logo arrives with the GUX
 * brand guidelines this is a typographic wordmark: replace the contents with
 * the logo file (e.g. <img src="/images/rem-invest-logo.svg" alt="REM INVEST" />)
 * and every screen picks it up.
 */
export function RemLogo({ tone = 'dark', className }: Props) {
    return (
        <span
            className={cn(
                'inline-flex items-baseline gap-1.5 font-display text-xl leading-none font-semibold tracking-wide whitespace-nowrap',
                tone === 'light' ? 'text-ivory-50' : 'text-navy-900',
                className,
            )}
        >
            REM
            <span
                className={cn(
                    'font-sans text-xs font-semibold tracking-[0.25em]',
                    tone === 'light'
                        ? 'text-champagne-500'
                        : 'text-champagne-700',
                )}
            >
                INVEST
            </span>
        </span>
    );
}
