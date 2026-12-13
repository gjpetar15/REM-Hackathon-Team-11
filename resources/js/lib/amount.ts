import type { Locale } from '@/lib/i18n';

/**
 * Reads an EUR amount the way the investor types it (task 18):
 * MK "30.000" or "30.000,50", EN "30,000" or "30,000.50", plain "30000".
 * Returns the amount rounded to cents, or null when it is not a number.
 */
export function parseAmount(input: string, locale: Locale): number | null {
    let text = input.replace(/[\s€\u00a0]/g, '');

    if (text === '') {
        return null;
    }

    const [thousands, decimal] = locale === 'en' ? [',', '.'] : ['.', ','];
    const decimalAt = text.lastIndexOf(decimal);
    const otherAt = text.lastIndexOf(thousands);

    // "30.50" typed in MK (or "30,50" in EN): one separator followed by one or
    // two digits is a decimal point, whichever symbol was used.
    if (decimalAt === -1 && otherAt !== -1 && /^\d+[.,]\d{1,2}$/.test(text)) {
        text = text.replace(thousands, '.');
    } else {
        text = text.split(thousands).join('').replace(decimal, '.');
    }

    if (!/^\d+(\.\d{1,2})?$/.test(text)) {
        return null;
    }

    return Math.round(Number(text) * 100) / 100;
}

/** An amount for an input field: "30000" or "30000.5", no grouping. */
export function amountInputValue(amount: number): string {
    return Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
}
