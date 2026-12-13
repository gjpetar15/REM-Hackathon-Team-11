<?php

namespace App\Domain\Portfolio;

use App\Enums\AllocationStatus;
use App\Models\Allocation;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Where an investor's money stands (task 18). Computed, never stored:
 *
 *   paid        = sum of the payments REM recorded
 *   confirmed   = sum of confirmed allocations (locked)
 *   pending     = sum of allocations waiting for REM
 *   unallocated = paid − confirmed − pending
 */
final readonly class InvestorBalance
{
    public function __construct(
        public int $paidCents,
        public int $confirmedCents,
        public int $pendingCents,
    ) {}

    /**
     * One round trip: the database is far away, so the three sums are read
     * with a single query.
     */
    public static function for(User $investor): self
    {
        $row = DB::query()->selectRaw(
            '(select coalesce(sum(amount_eur), 0) from payments where investor_id = ?) as paid,'
            .' (select coalesce(sum(amount_eur), 0) from allocations where investor_id = ? and status = ?) as confirmed,'
            .' (select coalesce(sum(amount_eur), 0) from allocations where investor_id = ? and status = ?) as pending',
            [
                $investor->id,
                $investor->id, AllocationStatus::Confirmed->value,
                $investor->id, AllocationStatus::Pending->value,
            ],
        )->first();

        return new self(
            Money::toCents($row->paid ?? 0),
            Money::toCents($row->confirmed ?? 0),
            Money::toCents($row->pending ?? 0),
        );
    }

    /**
     * From rows a page has loaded anyway (no extra query).
     *
     * @param  iterable<Payment>  $payments
     * @param  iterable<Allocation>  $allocations
     */
    public static function fromModels(iterable $payments, iterable $allocations): self
    {
        $paid = $confirmed = $pending = 0;

        foreach ($payments as $payment) {
            $paid += Money::toCents($payment->amount_eur);
        }

        foreach ($allocations as $allocation) {
            match ($allocation->status) {
                AllocationStatus::Confirmed => $confirmed += Money::toCents($allocation->amount_eur),
                AllocationStatus::Pending => $pending += Money::toCents($allocation->amount_eur),
                default => null,
            };
        }

        return new self($paid, $confirmed, $pending);
    }

    /**
     * From the sums loaded with User::scopeWithBalanceTotals() (lists).
     */
    public static function fromTotals(int|float|string|null $paid, int|float|string|null $confirmed, int|float|string|null $pending): self
    {
        return new self(Money::toCents($paid), Money::toCents($confirmed), Money::toCents($pending));
    }

    public function unallocatedCents(): int
    {
        return max(0, $this->paidCents - $this->confirmedCents - $this->pendingCents);
    }

    public function allocatedCents(): int
    {
        return $this->confirmedCents + $this->pendingCents;
    }

    public function hasUnallocated(): bool
    {
        return $this->unallocatedCents() > 0;
    }

    /**
     * @return array{paidEur: float, confirmedEur: float, pendingEur: float, unallocatedEur: float}
     */
    public function toArray(): array
    {
        return [
            'paidEur' => Money::toEur($this->paidCents),
            'confirmedEur' => Money::toEur($this->confirmedCents),
            'pendingEur' => Money::toEur($this->pendingCents),
            'unallocatedEur' => Money::toEur($this->unallocatedCents()),
        ];
    }
}
