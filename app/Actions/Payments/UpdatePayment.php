<?php

namespace App\Actions\Payments;

use App\Domain\Portfolio\Money;
use App\Models\Payment;
use App\Models\User;
use App\Support\UnallocatedReminders;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

/**
 * Correct a recorded payment (task 18), as long as the payments still cover
 * what the investor has allocated.
 */
class UpdatePayment
{
    use GuardsAllocatedMoney;

    public function handle(User $admin, Payment $payment, PaymentData $data): Payment
    {
        Gate::forUser($admin)->authorize('update', $payment);

        [$change, $investor] = DB::transaction(function () use ($payment, $data): array {
            $investor = $this->lockInvestor($payment->investor_id);
            $change = $data->amountCents - Money::toCents($payment->amount_eur);

            if ($change < 0) {
                $this->ensureStillCovered($investor, $change);
            }

            $payment->fill($data->attributes())->save();

            return [$change, $investor];
        });

        $change > 0
            ? UnallocatedReminders::restart($investor)
            : UnallocatedReminders::sync($investor);

        return $payment;
    }
}
