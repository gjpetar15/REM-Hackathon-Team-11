<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Payments\DeletePayment;
use App\Actions\Payments\PaymentData;
use App\Actions\Payments\RecordPayment;
use App\Actions\Payments\UpdatePayment;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * Admin: record, correct and remove an investor's payments (task 18).
 */
class PaymentsController
{
    public function store(Request $request, User $user, #[CurrentUser] User $admin, RecordPayment $record): RedirectResponse
    {
        $record->handle($admin, $user, PaymentData::fromValidated($this->validated($request)));

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The payment was recorded.')]);

        return to_route('admin.users.show', $user);
    }

    public function update(Request $request, Payment $payment, #[CurrentUser] User $admin, UpdatePayment $update): RedirectResponse
    {
        $update->handle($admin, $payment, PaymentData::fromValidated($this->validated($request)));

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The payment was updated.')]);

        return to_route('admin.users.show', $payment->investor_id);
    }

    public function destroy(Payment $payment, #[CurrentUser] User $admin, DeletePayment $delete): RedirectResponse
    {
        $investorId = $payment->investor_id;
        $delete->handle($admin, $payment);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The payment was deleted.')]);

        return to_route('admin.users.show', $investorId);
    }

    /**
     * @return array{amount_eur: string, paid_on: string, reference?: string|null, note?: string|null}
     */
    private function validated(Request $request): array
    {
        /** @var array{amount_eur: string, paid_on: string, reference?: string|null, note?: string|null} */
        return $request->validate([
            'amount_eur' => ['required', 'numeric', 'decimal:0,2', 'min:1', 'max:100000000'],
            'paid_on' => ['required', 'date', 'before_or_equal:today'],
            'reference' => ['nullable', 'string', 'max:100'],
            'note' => ['nullable', 'string', 'max:2000'],
        ]);
    }
}
