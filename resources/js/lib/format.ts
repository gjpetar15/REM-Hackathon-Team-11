/**
 * Locale-aware formatting for money, percentages and dates (task 06).
 *
 *   formatEUR(200000, 'mk')      → "200.000 €"
 *   formatEUR(200000, 'en')      → "€200,000"
 *   formatPercent(27.2, 'mk')    → "+27,2%"
 *   formatPercent(27.2, 'en')    → "+27.2%"
 *   formatDate('2026-12-12', 'mk')          → "12 декември 2026"
 *   formatDate('2026-12-12', 'en')          → "12 December 2026"
 *   formatDate('2026-12-12', 'mk', 'short') → "12.12.2026"
 *   formatDate('2026-12-12', 'en', 'short') → "12/12/2026"
 *
 * In components, prefer the useFormat() hook: it uses the current language.
 * Amounts from the database arrive as decimal strings ("200000.00"); both
 * numbers and numeric strings are accepted. null / invalid input renders "—".
 *
 * The rules are written out here instead of using Intl: several browsers
 * (including some Chromium builds) ship without Macedonian locale data and
 * would silently print English formats. This way every browser and the SSR
 * server produce exactly the same text.
 *
 * The space in "200.000 €" is a no-break space (U+00A0), so the amount
 * never wraps away from its currency sign.
 */
import type { Locale } from '@/lib/i18n';

export const EMPTY_VALUE = '—';

const NBSP = '\u00a0';

const separators: Record<Locale, { group: string; decimal: string }> = {
    mk: { group: '.', decimal: ',' },
    en: { group: ',', decimal: '.' },
};

const monthNames: Record<Locale, string[]> = {
    mk: [
        'јануари',
        'февруари',
        'март',
        'април',
        'мај',
        'јуни',
        'јули',
        'август',
        'септември',
        'октомври',
        'ноември',
        'декември',
    ],
    en: [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
    ],
};

type NumericInput = number | string | null | undefined;

function toNumber(value: NumericInput): number | null {
    if (value === null || value === undefined || value === '') {
        return null;
    }

    const number = typeof value === 'number' ? value : Number(value);

    return Number.isFinite(number) ? number : null;
}

/**
 * Splits a number into its sign and its formatted digits, e.g.
 * (-1500.5, 1, 'mk') → { negative: true, digits: "1.500,5" }.
 */
function formatParts(value: number, decimals: number, locale: Locale) {
    const { group, decimal } = separators[locale];
    const rounded = Math.abs(value).toFixed(decimals);
    const [integer, fraction] = rounded.split('.');
    const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, group);

    return {
        // A value that rounds to zero ("-0.0") has no sign.
        negative: value < 0 && Number(rounded) !== 0,
        isZero: Number(rounded) === 0,
        digits: fraction ? `${grouped}${decimal}${fraction}` : grouped,
    };
}

export type FormatEurOptions = {
    /** Decimal places (default 0: whole euros). */
    decimals?: number;
};

export function formatEUR(
    value: NumericInput,
    locale: Locale,
    { decimals = 0 }: FormatEurOptions = {},
): string {
    const number = toNumber(value);

    if (number === null) {
        return EMPTY_VALUE;
    }

    const { negative, digits } = formatParts(number, decimals, locale);
    const sign = negative ? '-' : '';

    return locale === 'mk' ? `${sign}${digits}${NBSP}€` : `${sign}€${digits}`;
}

export type FormatPercentOptions = {
    /** Decimal places (default 1). */
    decimals?: number;
    /** Show "+" in front of positive values (default true). */
    signed?: boolean;
};

/**
 * @param value Percentage points, as stored in the database: 27.2 means 27.2%.
 */
export function formatPercent(
    value: NumericInput,
    locale: Locale,
    { decimals = 1, signed = true }: FormatPercentOptions = {},
): string {
    const number = toNumber(value);

    if (number === null) {
        return EMPTY_VALUE;
    }

    const { negative, isZero, digits } = formatParts(number, decimals, locale);
    const sign = negative ? '-' : signed && !isZero ? '+' : '';

    return `${sign}${digits}%`;
}

export function formatNumber(
    value: NumericInput,
    locale: Locale,
    decimals = 0,
): string {
    const number = toNumber(value);

    if (number === null) {
        return EMPTY_VALUE;
    }

    const { negative, digits } = formatParts(number, decimals, locale);

    return `${negative ? '-' : ''}${digits}`;
}

export type DateStyle = 'short' | 'long';

/**
 * @param value A Date, or an ISO string from the server ("2026-12-12" or a full timestamp).
 * @param style 'long' (default): "12 December 2026"; 'short': "12/12/2026" (mk "12.12.2026").
 */
export function formatDate(
    value: Date | string | null | undefined,
    locale: Locale,
    style: DateStyle = 'long',
): string {
    if (value === null || value === undefined || value === '') {
        return EMPTY_VALUE;
    }

    // A bare date ("2026-12-12") is parsed as UTC midnight by Date; read it
    // as a local calendar date instead, so it never shifts by a day.
    const date =
        typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
            ? new Date(`${value}T00:00:00`)
            : new Date(value);

    if (Number.isNaN(date.getTime())) {
        return EMPTY_VALUE;
    }

    const day = date.getDate();
    const month = date.getMonth();
    const year = date.getFullYear();

    if (style === 'short') {
        const dd = String(day).padStart(2, '0');
        const mm = String(month + 1).padStart(2, '0');

        return locale === 'mk' ? `${dd}.${mm}.${year}` : `${dd}/${mm}/${year}`;
    }

    return `${day} ${monthNames[locale][month]} ${year}`;
}

const relativeWords: Record<
    Locale,
    {
        today: string;
        yesterday: string;
        days: (count: number) => string;
        weeks: (count: number) => string;
        months: (count: number) => string;
    }
> = {
    mk: {
        today: 'денес',
        yesterday: 'вчера',
        days: (count) => `пред ${count} дена`,
        weeks: (count) => `пред ${count} нед.`,
        months: (count) => `пред ${count} мес.`,
    },
    en: {
        today: 'today',
        yesterday: 'yesterday',
        days: (count) => `${count} days ago`,
        weeks: (count) => (count === 1 ? '1 week ago' : `${count} weeks ago`),
        months: (count) =>
            count === 1 ? '1 month ago' : `${count} months ago`,
    },
};

/**
 * How long ago something happened, in whole calendar days:
 * "денес", "вчера", "пред 2 дена", "пред 1 нед." / "today", "2 days ago"...
 * Older than 60 days falls back to the date itself.
 *
 * @param now Reference time (defaults to the current time; pass it in tests).
 */
export function formatRelativeDate(
    value: Date | string | null | undefined,
    locale: Locale,
    now: Date = new Date(),
): string {
    if (value === null || value === undefined || value === '') {
        return EMPTY_VALUE;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return EMPTY_VALUE;
    }

    const startOfDay = (day: Date) =>
        new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
    const days = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);
    const words = relativeWords[locale];

    if (days <= 0) {
        return words.today;
    }

    if (days === 1) {
        return words.yesterday;
    }

    if (days < 7) {
        return words.days(days);
    }

    if (days < 30) {
        return words.weeks(Math.floor(days / 7));
    }

    if (days <= 60) {
        return words.months(Math.floor(days / 30));
    }

    return formatDate(date, locale);
}
