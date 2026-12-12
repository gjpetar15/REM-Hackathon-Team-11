import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type Props = {
    /** 'light' (default) on ivory, 'dark' on the navy auth panel. */
    tone?: 'light' | 'dark';
    className?: string;
};

/**
 * Credit required by both briefs: Brainster Next logo and the line
 * "Built by Brainster Next students". Shown on the login screen and in Profile.
 *
 * Logo slot: replace the wordmark below with the official Brainster Next
 * logo file once the team has it (keep the alt text).
 */
export function BrainsterCredit({ tone = 'light', className }: Props) {
    const { t } = useTranslation();
    const dark = tone === 'dark';

    return (
        <div
            className={cn(
                'flex flex-col items-center gap-2 text-center text-xs',
                dark ? 'text-navy-100/60' : 'text-ink-500',
                className,
            )}
        >
            <span
                role="img"
                aria-label="Brainster Next"
                className={cn(
                    'rounded-md border px-2.5 py-1 text-sm font-bold tracking-tight',
                    dark
                        ? 'border-navy-600 bg-navy-800 text-ivory-50'
                        : 'border-line bg-card text-ink-900',
                )}
            >
                <span aria-hidden>
                    brainster
                    <span
                        className={
                            dark ? 'text-champagne-500' : 'text-champagne-700'
                        }
                    >
                        .
                    </span>
                    next
                </span>
            </span>
            <span>{t('Built by Brainster Next students')}</span>
        </div>
    );
}
