import { useMemo } from 'react';
import {
    formatDate,
    formatEUR,
    formatNumber,
    formatPercent,
    formatRelativeDate,
} from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import type {
    DateStyle,
    FormatEurOptions,
    FormatPercentOptions,
} from '@/lib/format';

type NumericInput = number | string | null | undefined;

/**
 * The formatters from lib/format.ts, bound to the current language:
 *
 *   const { formatEUR, formatPercent } = useFormat();
 *   formatEUR(plan.total_capital_eur);   // "200.000 €" / "€200,000"
 */
export function useFormat() {
    const { locale } = useTranslation();

    return useMemo(
        () => ({
            locale,
            formatEUR: (value: NumericInput, options?: FormatEurOptions) =>
                formatEUR(value, locale, options),
            formatPercent: (
                value: NumericInput,
                options?: FormatPercentOptions,
            ) => formatPercent(value, locale, options),
            formatNumber: (value: NumericInput, decimals?: number) =>
                formatNumber(value, locale, decimals),
            formatDate: (
                value: Date | string | null | undefined,
                style?: DateStyle,
            ) => formatDate(value, locale, style),
            formatRelativeDate: (value: Date | string | null | undefined) =>
                formatRelativeDate(value, locale),
        }),
        [locale],
    );
}
