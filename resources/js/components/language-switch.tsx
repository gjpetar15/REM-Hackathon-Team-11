import { router } from '@inertiajs/react';
import type { Locale } from '@/lib/i18n';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { update } from '@/routes/locale';

const LANGUAGES: { locale: Locale; label: string }[] = [
    { locale: 'mk', label: 'МК' },
    { locale: 'en', label: 'EN' },
];

/**
 * The МК | EN pill from the Figma login screen. Saves the choice in the
 * session (and on the user, when signed in) and reloads the strings.
 */
export default function LanguageSwitch({ className }: { className?: string }) {
    const { locale, t } = useTranslation();

    const change = (next: Locale) => {
        if (next !== locale) {
            router.post(
                update.url(),
                { locale: next },
                { preserveScroll: true, preserveState: true },
            );
        }
    };

    return (
        <div
            role="group"
            aria-label={t('Language')}
            className={cn(
                'flex items-center gap-0.5 rounded-full bg-white/10 p-1 text-xs font-semibold ring-1 ring-white/15 backdrop-blur',
                className,
            )}
        >
            {LANGUAGES.map(({ locale: option, label }) => (
                <button
                    key={option}
                    type="button"
                    lang={option}
                    aria-pressed={locale === option}
                    onClick={() => change(option)}
                    className={cn(
                        'min-w-9 rounded-full px-2.5 py-1 transition-colors focus-visible:ring-2 focus-visible:ring-champagne-300 focus-visible:outline-none',
                        locale === option
                            ? 'bg-white text-navy-900'
                            : 'text-white/80 hover:text-white',
                    )}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}
