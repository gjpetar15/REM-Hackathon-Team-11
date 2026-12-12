<?php

namespace App\Enums;

/**
 * Whether a project is still running (projects.status).
 */
enum ProjectStatus: string
{
    case Active = 'active';
    case Completed = 'completed';
}
