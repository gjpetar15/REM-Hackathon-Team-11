<?php

namespace App\Support;

use Carbon\CarbonInterface;

/**
 * Server-side formatting for emails and push messages, matching the
 * frontend formatters (resources/js/lib/format.ts): MK "50.000 €",
 * EN "€50,000", cents only when there are any.
 */
final class Format
{
    public static function eur(float $amount, ?string $locale = null): string
    {
        $locale ??= app()->getLocale();
        $decimals = fmod(round($amount * 100), 100.0) === 0.0 ? 0 : 2;

        return $locale === 'en'
            ? '€'.number_format($amount, $decimals, '.', ',')
            : number_format($amount, $decimals, ',', '.').' €';
    }

    public static function date(CarbonInterface $date): string
    {
        return $date->format('d.m.Y');
    }
}
