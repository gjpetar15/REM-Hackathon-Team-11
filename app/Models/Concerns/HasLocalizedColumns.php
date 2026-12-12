<?php

namespace App\Models\Concerns;

use App\Enums\Locale;

/**
 * Bilingual content stored as <column>_mk / <column>_en pairs (task 06).
 *
 *     $category->localized('name');          // name_en for English users, name_mk otherwise
 *     $project->localized('summary', 'mk');  // a specific language
 *
 * Macedonian is the source language: an empty English column falls back to it.
 */
trait HasLocalizedColumns
{
    public function localized(string $column, ?string $locale = null): ?string
    {
        $locale = Locale::tryFrom($locale ?? app()->getLocale()) ?? Locale::Mk;

        $value = $this->getAttribute("{$column}_{$locale->value}");

        if ($value === null || $value === '') {
            $value = $this->getAttribute("{$column}_".Locale::Mk->value);
        }

        return $value === null ? null : (string) $value;
    }
}
