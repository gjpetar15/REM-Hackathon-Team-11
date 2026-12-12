<?php

namespace App\Enums;

/**
 * Type of a project update shown in the activity feed (project_updates.kind).
 */
enum UpdateKind: string
{
    case Progress = 'progress';
    case Milestone = 'milestone';
    case Sold = 'sold';
    case News = 'news';
}
