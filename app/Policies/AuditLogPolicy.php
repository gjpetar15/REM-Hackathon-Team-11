<?php

namespace App\Policies;

use App\Models\AuditLog;
use App\Models\User;

/**
 * Only admins read the audit trail. Nobody creates, edits or deletes entries
 * by hand: there are deliberately no create/update/delete abilities.
 */
class AuditLogPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdmin();
    }

    public function view(User $user, AuditLog $auditLog): bool
    {
        return $user->isAdmin();
    }
}
