<?php

namespace App\Support;

use App\Domain\Portfolio\Money;
use App\Models\Allocation;
use App\Models\Payment;

/**
 * Page data for allocations and payments (task 18), so the investor and
 * admin pages describe them the same way. Load project.category (and, for
 * admins, investor and decider) first.
 */
final class AllocationData
{
    /**
     * @return array<string, mixed>
     */
    public static function forInvestor(Allocation $allocation): array
    {
        return [
            'id' => $allocation->id,
            'projectName' => $allocation->project->name,
            'projectSlug' => $allocation->project->slug,
            'categoryName' => $allocation->project->category->localized('name'),
            'amountEur' => Money::toEur(Money::toCents($allocation->amount_eur)),
            'status' => $allocation->status->value,
            'submittedAt' => $allocation->submitted_at?->toIso8601String(),
            'decidedAt' => $allocation->decided_at?->toIso8601String(),
            'declineReason' => $allocation->decline_reason,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function forAdmin(Allocation $allocation): array
    {
        return [
            ...self::forInvestor($allocation),
            'investor' => [
                'id' => $allocation->investor->id,
                'name' => $allocation->investor->name,
                'email' => $allocation->investor->email,
            ],
            'decidedBy' => $allocation->decider?->name,
        ];
    }

    /**
     * What the investor sees of a payment: never the admin's internal note.
     *
     * @return array<string, mixed>
     */
    public static function paymentForInvestor(Payment $payment): array
    {
        return [
            'id' => $payment->id,
            'amountEur' => Money::toEur(Money::toCents($payment->amount_eur)),
            'paidOn' => $payment->paid_on->toDateString(),
            'reference' => $payment->reference,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function paymentForAdmin(Payment $payment): array
    {
        return [
            ...self::paymentForInvestor($payment),
            'note' => $payment->note,
            'createdBy' => $payment->creator?->name,
            'createdAt' => $payment->created_at?->toIso8601String(),
        ];
    }
}
