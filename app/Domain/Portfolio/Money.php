<?php

namespace App\Domain\Portfolio;

/**
 * EUR amounts as integer cents, so sums and differences never drift the way
 * floats do. Database decimals (strings in Postgres, numbers in SQLite) go
 * in through toCents(); amounts for the UI come out through toEur().
 */
final class Money
{
    public static function toCents(int|float|string|null $amount): int
    {
        if ($amount === null || $amount === '') {
            return 0;
        }

        return (int) round(((float) $amount) * 100);
    }

    public static function toEur(int $cents): float
    {
        return $cents / 100;
    }

    /**
     * A decimal string for a decimal(14,2) column.
     */
    public static function toDecimal(int $cents): string
    {
        $sign = $cents < 0 ? '-' : '';
        $cents = abs($cents);

        return sprintf('%s%d.%02d', $sign, intdiv($cents, 100), $cents % 100);
    }
}
