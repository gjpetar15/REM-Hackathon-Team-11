<?php

namespace App\Actions\Payments;

use App\Domain\Portfolio\Money;
use App\Models\Payment;
use App\Models\User;
use App\Support\UnallocatedReminders;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

/**
 * Remove a payment recorded by mistake (task 18), as long as the remaining
 * payments still cover what the investor has allocated.
 */
class DeletePayment
{
    use GuardsAllocatedMoney;

    public function handle(User $admin, Payment $payment): void
    {
        Gate::forUser($admin)->authorize('delete', $payment);

        $investor = $payment->investor;

        DB::transaction(function () use ($payment): void {
            $investor = $this->lockInvestor($payment->investor);
            $this->ensureStillCovered($investor, -Money::toCents($payment->amount_eur));
            $payment->delete();
        });

        UnallocatedReminders::sync($investor);
    }
}
