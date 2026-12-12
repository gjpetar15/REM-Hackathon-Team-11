import { router } from '@inertiajs/react';
import { useTranslation } from '@/hooks/use-translation';
import { locales } from '@/i18n';
import type { Locale } from '@/i18n';
import { cn } from '@/lib/utils';
import { update } from '@/routes/locale';

type Props = {
    /** 'light' on navy backgrounds. */
    tone?: 'light' | 'dark';
    className?: string;
};

/**
 * MK | EN switch. Saves the choice (users.locale, or the session for guests)
 * and reloads the page props, so every string and number re-renders.
 */
export function LanguageSwitch({ tone = 'dark', className }: Props) {
    const { t, locale } = useTranslation();

    const change = (next: Locale) => {
        if (next === locale) {
            return;
        }

        router.put(update.url(), { locale: next }, { preserveScroll: true });
    };

    return (
        <div
            role="group"
            aria-label={t('shell.language')}
            className={cn(
                'inline-flex rounded-full border p-0.5',
                tone === 'light' ? 'border-navy-600' : 'border-line',
                className,
            )}
        >
            {locales.map((option) => {
                const active = option === locale;

                return (
                    <button
                        key={option}
                        type="button"
                        lang={option}
                        aria-pressed={active}
                        title={t(`shell.languages.${option}`)}
                        onClick={() => change(option)}
                        className={cn(
                            'min-h-11 min-w-11 rounded-full px-2 text-xs font-semibold tracking-wide uppercase transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                            active
                                ? tone === 'light'
                                    ? 'bg-champagne-500 text-navy-900'
                                    : 'bg-navy-900 text-ivory-50'
                                : tone === 'light'
                                  ? 'text-navy-100 hover:bg-navy-700'
                                  : 'text-ink-700 hover:bg-ivory-100',
                        )}
                    >
                        <span className="sr-only">
                            {t(`shell.languages.${option}`)}
                        </span>
                        <span aria-hidden>{option}</span>
                    </button>
                );
            })}
        </div>
    );
}
