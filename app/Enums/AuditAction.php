<?php

namespace App\Enums;

/**
 * What happened to an audited record (audit_logs.action).
 */
enum AuditAction: string
{
    case Created = 'created';
    case Updated = 'updated';
    case Deleted = 'deleted';
}
