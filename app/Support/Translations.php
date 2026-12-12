<?php

namespace App\Support;

/**
 * UI strings for the frontend. One JSON file per language in lang/
 * (lang/mk.json), keyed by the English text, the same files Laravel's __()
 * uses on the server. English needs no file: the key is the text.
 */
class Translations
{
    /** @var array<string, array<string, string>> */
    private static array $cache = [];

    /**
     * @return array<string, string>
     */
    public static function for(string $locale): array
    {
        return self::$cache[$locale] ??= self::load($locale);
    }

    /**
     * @return array<string, string>
     */
    private static function load(string $locale): array
    {
        $path = lang_path("{$locale}.json");

        if (! is_file($path)) {
            return [];
        }

        $decoded = json_decode((string) file_get_contents($path), true);
        $lines = [];

        foreach (is_array($decoded) ? $decoded : [] as $key => $value) {
            if (is_string($key) && is_string($value)) {
                $lines[$key] = $value;
            }
        }

        return $lines;
    }
}
