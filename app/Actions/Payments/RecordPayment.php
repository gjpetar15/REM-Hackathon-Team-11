<?php

namespace App\Actions\Payments;

use App\Models\Payment;
use App\Models\User;
use App\Notifications\PaymentRecorded;
use App\Support\Notify;
use App\Support\UnallocatedReminders;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

/**
 * An admin records money an investor paid to REM (task 18). The new money
 * is unallocated: the investor is notified and a new reminder episode starts.
 */
class RecordPayment
{
    public function handle(User $admin, User $investor, PaymentData $data): Payment
    {
        Gate::forUser($admin)->authorize('create', [Payment::class, $investor]);

        $payment = DB::transaction(function () use ($admin, $investor, $data): Payment {
            $payment = new Payment($data->attributes());
            $payment->forceFill(['investor_id' => $investor->id, 'created_by' => $admin->id])->save();

            return $payment;
        });

        // An invited investor sees it when they first sign in; no reminder before that.
        if ($investor->isApproved()) {
            UnallocatedReminders::restart($investor);
            Notify::send($investor, new PaymentRecorded($payment));
        }

        return $payment;
    }
}
