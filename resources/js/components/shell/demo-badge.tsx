import { usePage } from '@inertiajs/react';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type Props = {
    /** 'light' on ivory, 'dark' on the navy mobile header. */
    tone?: 'light' | 'dark';
    /** Show "Simulated data" next to the chip (default true). */
    withLabel?: boolean;
    className?: string;
};

/**
 * The "DEMO" chip with "Simulated data" (Figma), shown while
 * config('app.demo_mode') is on (env DEMO_MODE). Renders nothing otherwise.
 */
export function DemoBadge({
    tone = 'light',
    withLabel = true,
    className,
}: Props) {
    const { demoMode } = usePage().props;
    const { t } = useTranslation();

    if (!demoMode) {
        return null;
    }

    return (
        <span
            title={t(
                'All figures in the portal are simulated until real REM data is loaded.',
            )}
            className={cn(
                'inline-flex items-center gap-2 text-xs whitespace-nowrap',
                tone === 'dark' ? 'text-navy-100' : 'text-ink-500',
                className,
            )}
        >
            <span className="rounded-md bg-champagne-500 px-1.5 py-0.5 text-[0.625rem] leading-none font-bold tracking-wider text-navy-900 uppercase">
                {t('DEMO')}
            </span>
            {withLabel && <span>{t('Simulated data')}</span>}
        </span>
    );
}
