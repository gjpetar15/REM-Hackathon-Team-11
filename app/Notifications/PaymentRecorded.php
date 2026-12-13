<?php

namespace App\Notifications;

use App\Domain\Portfolio\Money;
use App\Models\Payment;
use App\Models\User;
use App\Notifications\Concerns\SendsPushWhenEnabled;
use App\Support\Format;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * REM recorded a payment: the money is now there to allocate (task 18).
 */
class PaymentRecorded extends Notification
{
    use SendsPushWhenEnabled;

    public function __construct(public readonly Payment $payment) {}

    /**
     * @return list<string>
     */
    public function via(User $notifiable): array
    {
        return ['database', ...$this->pushChannels($notifiable)];
    }

    /**
     * Stored as data, translated when shown, so it follows the UI language.
     *
     * @return array<string, mixed>
     */
    public function toArray(User $notifiable): array
    {
        return [
            'kind' => 'payment_recorded',
            'amountEur' => Money::toEur(Money::toCents($this->payment->amount_eur)),
            'paidOn' => $this->payment->paid_on->toDateString(),
        ];
    }

    public function toWebPush(User $notifiable, Notification $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title(__('Payment recorded'))
            ->body(__('REM recorded your payment of :amount. You can now allocate it to projects.', [
                'amount' => Format::eur(Money::toEur(Money::toCents($this->payment->amount_eur))),
            ]))
            ->icon('/apple-touch-icon.png')
            ->data(['url' => route('investments.index')]);
    }
}
