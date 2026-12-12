<?php

namespace App\Enums;

/**
 * Life cycle of an investment plan (investment_plans.status).
 */
enum PlanStatus: string
{
    case Draft = 'draft';
    case Submitted = 'submitted';
    case Reviewed = 'reviewed';
}
