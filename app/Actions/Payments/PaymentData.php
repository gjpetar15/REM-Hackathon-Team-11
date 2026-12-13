<?php

namespace App\Actions\Payments;

use App\Domain\Portfolio\Money;

/**
 * Validated payment input from the admin forms.
 */
final readonly class PaymentData
{
    public function __construct(
        public int $amountCents,
        public string $paidOn,
        public ?string $reference,
        public ?string $note,
    ) {}

    /**
     * @param  array{amount_eur: int|float|string, paid_on: string, reference?: string|null, note?: string|null}  $validated
     */
    public static function fromValidated(array $validated): self
    {
        return new self(
            Money::toCents($validated['amount_eur']),
            $validated['paid_on'],
            filled($validated['reference'] ?? null) ? trim((string) $validated['reference']) : null,
            filled($validated['note'] ?? null) ? trim((string) $validated['note']) : null,
        );
    }

    /**
     * @return array{amount_eur: string, paid_on: string, reference: string|null, note: string|null}
     */
    public function attributes(): array
    {
        return [
            'amount_eur' => Money::toDecimal($this->amountCents),
            'paid_on' => $this->paidOn,
            'reference' => $this->reference,
            'note' => $this->note,
        ];
    }
}
