<?php

namespace App\Enums;

/**
 * Life cycle of an allocation (allocations.status, task 18).
 *
 *  - Pending: sent to REM; the investor can still change or withdraw it.
 *  - Confirmed: REM confirmed it; locked, the money can no longer be moved.
 *  - Declined: REM declined it (with a reason); the money is free again.
 *  - Withdrawn: the investor took it back before REM decided.
 */
enum AllocationStatus: string
{
    case Pending = 'pending';
    case Confirmed = 'confirmed';
    case Declined = 'declined';
    case Withdrawn = 'withdrawn';

    /**
     * Statuses whose amount is taken out of the investor's unallocated money.
     *
     * @return list<self>
     */
    public static function committed(): array
    {
        return [self::Pending, self::Confirmed];
    }
}
