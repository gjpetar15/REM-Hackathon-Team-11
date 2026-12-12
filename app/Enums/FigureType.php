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
    case Simulated = 'simulated';
}
