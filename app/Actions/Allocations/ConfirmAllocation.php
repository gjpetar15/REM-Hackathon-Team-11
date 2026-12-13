<?php

namespace App\Actions\Allocations;

use App\Domain\Portfolio\InvestorBalance;
use App\Enums\AllocationStatus;
use App\Models\Allocation;
use App\Models\User;
use App\Notifications\AllocationConfirmed;
use App\Support\Notify;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

/**
 * REM confirms a pending allocation (task 18). From now on it is locked:
 * the investor can no longer change, withdraw or move it.
 */
class ConfirmAllocation
{
    use LocksInvestorBalance;

    /**
     * @throws ValidationException
     */
    public function handle(User $admin, Allocation $allocation): Allocation
    {
        Gate::forUser($admin)->authorize('confirm', $allocation);

        [$confirmed, $investor] = DB::transaction(function () use ($admin, $allocation): array {
            $investor = $this->lockInvestor($allocation->investor_id);
            $fresh = $this->lockPending($allocation);

            // Payments must still cover everything the investor allocated.
            $balance = InvestorBalance::for($investor);
            if ($balance->paidCents < $balance->allocatedCents()) {
                throw ValidationException::withMessages([
                    'allocation' => __("The investor's payments no longer cover their allocations. Record the missing payment first."),
                ]);
            }

            $fresh->forceFill([
                'status' => AllocationStatus::Confirmed,
                'decided_at' => now(),
                'decided_by' => $admin->id,
                'decline_reason' => null,
            ])->save();

            return [$fresh, $investor];
        });

        // The investor locked above, not a second query.
        $confirmed->setRelation('investor', $investor);
        Notify::send($investor, new AllocationConfirmed($confirmed));

        return $confirmed;
    }
}
