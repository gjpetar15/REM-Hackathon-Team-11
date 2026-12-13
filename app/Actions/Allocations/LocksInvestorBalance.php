<?php

namespace App\Actions\Allocations;

use App\Domain\Portfolio\InvestorBalance;
use App\Domain\Portfolio\Money;
use App\Models\Allocation;
use App\Models\User;
use App\Support\Format;
use Illuminate\Validation\ValidationException;

/**
 * Shared checks for allocation changes. The investor row is locked first, so
 * two requests (a double click, two tabs) can never spend the same money.
 */
trait LocksInvestorBalance
{
    /**
     * Lock and (re)load the investor. Pass the id when the model isn't loaded
     * yet: it saves a query (each one is a round trip to the remote database).
     */
    protected function lockInvestor(User|int $investor): User
    {
        $id = $investor instanceof User ? $investor->id : $investor;

        return User::query()->whereKey($id)->lockForUpdate()->firstOrFail();
    }

    /**
     * Re-read an allocation under lock and make sure it is still pending.
     *
     * @throws ValidationException
     */
    protected function lockPending(Allocation $allocation): Allocation
    {
        $fresh = Allocation::query()->with('project')->whereKey($allocation->id)->lockForUpdate()->firstOrFail();

        if (! $fresh->isPending()) {
            throw ValidationException::withMessages([
                'allocation' => __('This allocation was already decided by REM and can no longer be changed.'),
            ]);
        }

        return $fresh;
    }

    /**
     * @throws ValidationException
     */
    protected function ensureAvailable(InvestorBalance $balance, int $requestedCents, int $releasedCents = 0, string $field = 'amount_eur'): void
    {
        $available = $balance->unallocatedCents() + $releasedCents;

        if ($requestedCents > $available) {
            throw ValidationException::withMessages([
                $field => __('You can allocate at most :amount.', ['amount' => Format::eur(Money::toEur($available))]),
            ]);
        }
    }
}
