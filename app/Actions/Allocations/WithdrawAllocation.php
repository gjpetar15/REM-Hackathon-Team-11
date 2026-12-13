<?php

namespace App\Actions\Allocations;

use App\Enums\AllocationStatus;
use App\Models\Allocation;
use App\Models\User;
use App\Support\UnallocatedReminders;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

/**
 * The investor takes a pending allocation back before REM decides (task 18).
 */
class WithdrawAllocation
{
    use LocksInvestorBalance;

    /**
     * @throws ValidationException
     */
    public function handle(User $investor, Allocation $allocation): void
    {
        Gate::forUser($investor)->authorize('withdraw', $allocation);

        DB::transaction(function () use ($investor, $allocation): void {
            $this->lockInvestor($investor);
            $this->lockPending($allocation)->forceFill([
                'status' => AllocationStatus::Withdrawn,
                'decided_at' => now(),
                'decided_by' => $investor->id,
            ])->save();
        });

        UnallocatedReminders::restart($investor);
    }
}
