<?php

namespace App\Enums;

/**
 * Label every financial figure carries in the UI (brief §03 and §06, data integrity).
 */
enum FigureType: string
{
    case Actual = 'actual';
    case Historical = 'historical';
    case Target = 'target';
    // Shown as "Estimated": a projection, not a realised result.
    case Simulated = 'simulated';

    /** English source text of the label (translated with __()). */
    public function label(): string
    {
        return match ($this) {
            self::Actual => 'Actual',
            self::Historical => 'Historical',
            self::Target => 'Target',
            self::Simulated => 'Estimated',
        };
    }
}
