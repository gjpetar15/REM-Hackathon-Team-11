/**
 * Frontend translations (task 06). MK is the default, EN the second language.
 *
 * Strings live in one file per feature and language: i18n/mk/<feature>.ts is
 * the source, i18n/en/<feature>.ts is typed against it, so TypeScript fails
 * when an English string is missing. To add a feature:
 *
 *   1. create mk/investments.ts and en/investments.ts (copy shell.ts' shape)
 *   2. register both below
 *   3. use it:  const { t } = useTranslation();  t('investments.title')
 *
 * Server messages (validation, emails) are Laravel's lang/ files instead.
 */
import enComponents from './en/components';
import enProfile from './en/profile';
import enShell from './en/shell';
import mkComponents from './mk/components';
import mkProfile from './mk/profile';
import mkShell from './mk/shell';

export const locales = ['mk', 'en'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'mk';

const mk = {
    shell: mkShell,
    components: mkComponents,
    profile: mkProfile,
};

export type Dictionary = typeof mk;

const dictionaries: Record<Locale, Dictionary> = {
    mk,
    en: {
        shell: enShell,
        components: enComponents,
        profile: enProfile,
    },
};

/** Every translation key as a dotted path, e.g. 'shell.nav.home'. */
type Paths<T, Prefix extends string = ''> = {
    [K in keyof T & string]: T[K] extends string
        ? `${Prefix}${K}`
        : Paths<T[K], `${Prefix}${K}.`>;
}[keyof T & string];

export type TranslationKey = Paths<Dictionary>;

export type TranslationParams = Record<string, string | number>;

export function isLocale(value: unknown): value is Locale {
    return locales.includes(value as Locale);
}

/**
 * Looks a key up for a locale and fills in {placeholders}. Falls back to
 * Macedonian, then to the key itself, so a missing string is visible but
 * never breaks the page.
 */
export function translate(
    locale: Locale,
    key: TranslationKey,
    params: TranslationParams = {},
): string {
    const lookup = (dictionary: Dictionary): unknown =>
        key
            .split('.')
            .reduce<unknown>(
                (node, part) =>
                    node !== null && typeof node === 'object'
                        ? (node as Record<string, unknown>)[part]
                        : undefined,
                dictionary,
            );

    let value = lookup(dictionaries[locale]);

    if (typeof value !== 'string') {
        value = lookup(dictionaries[defaultLocale]);
    }

    if (typeof value !== 'string') {
        return key;
    }

    return value.replace(/\{(\w+)\}/g, (match, name: string) =>
        name in params ? String(params[name]) : match,
    );
}
