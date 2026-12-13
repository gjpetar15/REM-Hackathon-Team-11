<?php

namespace App\Actions\Allocations;

use App\Enums\AllocationStatus;
use App\Models\Allocation;
use App\Models\User;
use App\Notifications\AllocationDeclined;
use App\Support\Notify;
use App\Support\UnallocatedReminders;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

/**
 * REM declines a pending allocation with a reason the investor sees
 * (task 18). Its money is unallocated again.
 */
class DeclineAllocation
{
    use LocksInvestorBalance;

    /**
     * @throws ValidationException
     */
    public function handle(User $admin, Allocation $allocation, string $reason): Allocation
    {
        Gate::forUser($admin)->authorize('decline', $allocation);

        [$declined, $investor] = DB::transaction(function () use ($admin, $allocation, $reason): array {
            $investor = $this->lockInvestor($allocation->investor_id);
            $fresh = $this->lockPending($allocation);

            $fresh->forceFill([
                'status' => AllocationStatus::Declined,
                'decided_at' => now(),
                'decided_by' => $admin->id,
                'decline_reason' => trim($reason),
            ])->save();

            return [$fresh, $investor];
        });

        // The investor locked above, not another query.
        $declined->setRelation('investor', $investor);
        UnallocatedReminders::restart($investor);
        Notify::send($investor, new AllocationDeclined($declined));

        return $declined;
    }
}
