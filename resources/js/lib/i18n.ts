import { usePage } from '@inertiajs/react';

/**
 * MK + EN for the whole app. Strings live in lang/mk.json (keyed by the
 * English text, shared with Laravel's __()), so:
 *
 *   const { t } = useTranslation();
 *   t('Sign in');                                      // → "Најави се"
 *   t('Anonymous investor #:alias', { alias: 10423 }); // :placeholders
 *
 * Add every new UI string to lang/mk.json; a test fails if one is missing.
 */
export type Locale = 'mk' | 'en';

export type Replacements = Record<string, string | number>;

export function translate(
    translations: Record<string, string>,
    key: string,
    replacements: Replacements = {},
): string {
    let text = translations[key] ?? key;

    for (const [name, value] of Object.entries(replacements)) {
        text = text.replaceAll(`:${name}`, String(value));
    }

    return text;
}

export function useTranslation() {
    const { locale, translations } = usePage().props;

    return {
        locale,
        t: (key: string, replacements?: Replacements) =>
            translate(translations, key, replacements),
    };
}

/**
 * Locale tag for Intl formatting. For money, percentages and dates use
 * lib/format.ts (useFormat): some browsers lack Macedonian Intl data.
 */
export function intlLocale(locale: Locale): string {
    return locale === 'mk' ? 'mk-MK' : 'en-GB';
}

/**
 * Date and time in the viewer's time zone: "12.12.2026 · 10:24" (MK) or
 * "12/12/2026 · 10:24" (EN). Built from numeric parts because browsers don't
 * all ship Macedonian month names.
 */
export function formatDateTime(iso: string, locale: Locale): string {
    const date = new Date(iso);
    const pad = (value: number) => String(value).padStart(2, '0');
    const separator = locale === 'mk' ? '.' : '/';
    const day = [
        pad(date.getDate()),
        pad(date.getMonth() + 1),
        date.getFullYear(),
    ].join(separator);

    return `${day} · ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
