<?php

namespace App\Support;

/**
 * Global switch for the audit trail. Use withoutAuditing() for bulk jobs
 * such as the demo seeder, so they don't flood audit_logs.
 */
class Audit
{
    private static bool $enabled = true;

    public static function isEnabled(): bool
    {
        return self::$enabled;
    }

    /**
     * @template TReturn
     *
     * @param  callable(): TReturn  $callback
     * @return TReturn
     */
    public static function withoutAuditing(callable $callback): mixed
    {
        $previous = self::$enabled;
        self::$enabled = false;

        try {
            return $callback();
        } finally {
            self::$enabled = $previous;
        }
    }
}
