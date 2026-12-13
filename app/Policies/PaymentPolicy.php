<?php

namespace App\Policies;

use App\Enums\Role;
use App\Models\Payment;
use App\Models\User;

/**
 * Payments are recorded by REM admins only (task 18). Investors see their
 * own payments (read-only) on My Investments.
 */
class PaymentPolicy
{
    public function view(User $user, Payment $payment): bool
    {
        return $user->isAdmin() || ($user->isApproved() && $payment->investor_id === $user->id);
    }

    public function create(User $user, User $investor): bool
    {
        return $user->isAdmin() && $investor->role === Role::Investor;
    }

    public function update(User $user, Payment $payment): bool
    {
        return $user->isAdmin();
    }

    public function delete(User $user, Payment $payment): bool
    {
        return $user->isAdmin();
    }
}
