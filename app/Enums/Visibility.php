<?php

namespace App\Enums;

/**
 * How an investor appears to other investors (users.visibility).
 */
enum Visibility: string
{
    case Anonymous = 'anonymous';
    case Visible = 'visible';
}
