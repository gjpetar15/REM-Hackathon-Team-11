import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

type Props = {
    className?: string;
};

/**
 * Credit required by both briefs: Brainster Next logo and the line
 * "Built by Brainster Next students". Shown on the login screen and in Profile.
 *
 * Logo slot: replace the wordmark below with the official Brainster Next
 * logo file once the team has it (keep the alt text).
 */
export function BrainsterCredit({ className }: Props) {
    const { t } = useTranslation();

    return (
        <div
            className={cn(
                'flex flex-col items-center gap-2 text-center text-xs text-ink-500',
                className,
            )}
        >
            <span
                role="img"
                aria-label={t('shell.credit.logoAlt')}
                className="rounded-md border border-line bg-card px-2.5 py-1 text-sm font-bold tracking-tight text-ink-900"
            >
                <span aria-hidden>
                    brainster<span className="text-champagne-700">.</span>next
                </span>
            </span>
            <span>{t('shell.credit.line')}</span>
        </div>
    );
}
