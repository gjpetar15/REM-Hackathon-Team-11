<?php

namespace App\Enums;

/**
 * Approval state of an account (users.account_status). Only Approved accounts see portfolio data.
 */
enum AccountStatus: string
{
    case Pending = 'pending';
    case Approved = 'approved';
    case Rejected = 'rejected';
    case Deactivated = 'deactivated';
}
