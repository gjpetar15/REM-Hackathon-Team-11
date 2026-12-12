import { usePage } from '@inertiajs/react';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

/**
 * "DEMO · Simulated data", shown while config('app.demo_mode') is on
 * (env DEMO_MODE). Renders nothing otherwise.
 */
export function DemoBadge({ className }: { className?: string }) {
    const { demoMode } = usePage().props;
    const { t } = useTranslation();

    if (!demoMode) {
        return null;
    }

    return (
        <span
            title={t('shell.demoBadgeHint')}
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full border border-warning-600 bg-warning-100 px-2.5 py-1 text-[0.6875rem] leading-none font-semibold tracking-wide whitespace-nowrap text-warning-600',
                className,
            )}
        >
            <span
                aria-hidden
                className="size-1.5 rounded-full bg-warning-600"
            />
            {t('shell.demoBadge')}
        </span>
    );
}
