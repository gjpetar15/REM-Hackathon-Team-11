import { Link } from '@inertiajs/react';
import { ArrowRight, Wallet } from 'lucide-react';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { allocate } from '@/routes/investments';

/**
 * Figma "Reminder banner" (task 18): shown while money is unallocated, with
 * the way into the allocation screen. Not dismissible on purpose: it goes
 * away once everything is allocated.
 */
export function ReminderBanner({
    unallocatedEur,
    className,
}: {
    unallocatedEur: number;
    className?: string;
}) {
    const { t } = useTranslation();
    const { formatEUR } = useFormat();

    if (unallocatedEur <= 0) {
        return null;
    }

    return (
        <section
            aria-labelledby="reminder-heading"
            className={cn(
                'flex flex-col gap-3 rounded-2xl border border-champagne-300 bg-champagne-100 p-4 sm:flex-row sm:items-center',
                className,
            )}
        >
            <div className="flex min-w-0 flex-1 gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-champagne-500 text-white">
                    <Wallet aria-hidden className="size-5" />
                </span>
                <div className="min-w-0">
                    <h2
                        id="reminder-heading"
                        className="font-semibold text-navy-900"
                    >
                        {t('You have :amount to allocate', {
                            amount: formatEUR(unallocatedEur),
                        })}
                    </h2>
                    <p className="mt-0.5 text-sm text-ink-700">
                        {t(
                            'Choose which projects it goes to. REM confirms every allocation.',
                        )}
                    </p>
                </div>
            </div>
            <Link
                href={allocate()}
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-navy-900 px-4 text-sm font-semibold text-ivory-50 transition-colors hover:bg-navy-800 focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:ring-offset-2 focus-visible:outline-none sm:self-center"
            >
                {t('Allocate now')}
                <ArrowRight aria-hidden className="size-4" />
            </Link>
        </section>
    );
}
