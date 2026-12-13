<?php

namespace App\Actions\Payments;

use App\Domain\Portfolio\InvestorBalance;
use App\Domain\Portfolio\Money;
use App\Models\User;
use App\Support\Format;
use Illuminate\Validation\ValidationException;

/**
 * A payment can only be lowered or deleted while the investor's payments
 * still cover everything they allocated (confirmed + pending).
 */
trait GuardsAllocatedMoney
{
    /**
     * Lock the investor row so a concurrent allocation cannot slip in.
     */
    protected function lockInvestor(User $investor): User
    {
        return User::query()->whereKey($investor->id)->lockForUpdate()->firstOrFail();
    }

    /**
     * @throws ValidationException
     */
    protected function ensureStillCovered(User $investor, int $paidChangeCents): void
    {
        $balance = InvestorBalance::for($investor);

        if ($balance->paidCents + $paidChangeCents < $balance->allocatedCents()) {
            throw ValidationException::withMessages([
                'amount_eur' => __('The payments would no longer cover the :amount this investor has already allocated.', [
                    'amount' => Format::eur(Money::toEur($balance->allocatedCents())),
                ]),
            ]);
        }
    }
}
