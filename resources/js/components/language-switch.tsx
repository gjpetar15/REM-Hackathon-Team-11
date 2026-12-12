import { router } from '@inertiajs/react';
import type { Locale } from '@/lib/i18n';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { update } from '@/routes/locale';

const LANGUAGES: { locale: Locale; label: string }[] = [
    { locale: 'mk', label: 'МК' },
    { locale: 'en', label: 'EN' },
];

type Props = {
    /**
     * 'dark' (default): on the navy auth hero. 'light': on ivory, e.g. the
     * portal header and Profile (task 06), with 44px touch targets.
     */
    tone?: 'dark' | 'light';
    className?: string;
};

/**
 * The МК | EN pill from the Figma login screen. Saves the choice in the
 * session (and on the user, when signed in) and reloads the strings.
 */
export default function LanguageSwitch({ tone = 'dark', className }: Props) {
    const { locale, t } = useTranslation();
    const light = tone === 'light';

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
                'flex items-center gap-0.5 rounded-full p-1 text-xs font-semibold',
                light
                    ? 'border border-line bg-card'
                    : 'bg-white/10 ring-1 ring-white/15 backdrop-blur',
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
                        'rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none',
                        light
                            ? 'min-h-11 min-w-11 px-3 focus-visible:ring-ring'
                            : 'min-w-9 px-2.5 py-1 focus-visible:ring-champagne-300',
                        locale === option
                            ? light
                                ? 'bg-navy-900 text-ivory-50'
                                : 'bg-white text-navy-900'
                            : light
                              ? 'text-ink-700 hover:bg-ivory-100'
                              : 'text-white/80 hover:text-white',
                    )}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}
