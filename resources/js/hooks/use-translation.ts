import { usePage } from '@inertiajs/react';
import { useCallback } from 'react';
import { defaultLocale, isLocale, translate } from '@/i18n';
import type { Locale, TranslationKey, TranslationParams } from '@/i18n';

/** The current UI language, shared by the server (SetLocale middleware). */
export function useLocale(): Locale {
    const { locale } = usePage().props;

    return isLocale(locale) ? locale : defaultLocale;
}

/**
 * const { t, locale } = useTranslation();
 * t('shell.nav.home');                             // "Почетна" / "Home"
 * t('shell.greeting', { name: 'Ana' });            // "Welcome, Ana"
 */
export function useTranslation() {
    const locale = useLocale();

    const t = useCallback(
        (key: TranslationKey, params?: TranslationParams) =>
            translate(locale, key, params),
        [locale],
    );

    return { t, locale };
}
