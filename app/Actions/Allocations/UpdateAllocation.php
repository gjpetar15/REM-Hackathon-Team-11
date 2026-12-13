<?php

namespace App\Actions\Allocations;

use App\Domain\Portfolio\InvestorBalance;
use App\Domain\Portfolio\Money;
use App\Models\Allocation;
use App\Models\User;
use App\Support\UnallocatedReminders;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

/**
 * The investor changes the amount of a pending allocation (task 18).
 * Confirmed allocations are locked (policy), so they never get here.
 */
class UpdateAllocation
{
    use LocksInvestorBalance;

    /**
     * @throws ValidationException
     */
    public function handle(User $investor, Allocation $allocation, int $amountCents): Allocation
    {
        Gate::forUser($investor)->authorize('update', $allocation);

        $released = DB::transaction(function () use ($investor, $allocation, $amountCents): int {
            $investor = $this->lockInvestor($investor);
            $fresh = $this->lockPending($allocation);
            $current = Money::toCents($fresh->amount_eur);

            $this->ensureAvailable(InvestorBalance::for($investor), $amountCents, $current);

            $fresh->forceFill([
                'amount_eur' => Money::toDecimal($amountCents),
                'submitted_at' => now(),
            ])->save();

            return $current - $amountCents;
        });

        // Lowering it frees money: that money gets its own reminders.
        $released > 0 ? UnallocatedReminders::restart($investor) : UnallocatedReminders::sync($investor);

        return $allocation->refresh();
    }
}
