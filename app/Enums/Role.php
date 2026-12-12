<?php

namespace App\Enums;

/**
 * What a user may do: investors use the portal, admins run it (users.role).
 */
enum Role: string
{
    case Investor = 'investor';
    case Admin = 'admin';
}
