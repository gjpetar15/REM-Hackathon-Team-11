<?php

namespace App\Notifications;

use App\Domain\Portfolio\Money;
use App\Models\User;
use App\Notifications\Concerns\SendsPushWhenEnabled;
use App\Support\Format;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * "You still have money to allocate" (task 18). Always in the app; by email
 * unless the investor turned reminder emails off; by push when enabled.
 * How often it is sent is decided by App\Support\UnallocatedReminders.
 */
class UnallocatedFundsReminder extends Notification
{
    use SendsPushWhenEnabled;

    public function __construct(public readonly int $unallocatedCents) {}

    /**
     * @return list<string>
     */
    public function via(User $notifiable): array
    {
        return [
            'database',
            ...($notifiable->email_reminders ? ['mail'] : []),
            ...$this->pushChannels($notifiable),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(User $notifiable): array
    {
        return [
            'kind' => 'unallocated_reminder',
            'amountEur' => Money::toEur($this->unallocatedCents),
        ];
    }

    public function toMail(User $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject(__('You have :amount to allocate', ['amount' => $this->amount()]))
            ->greeting(__('Hello :name,', ['name' => $notifiable->name]))
            ->line(__('You have :amount that is not allocated to any project yet.', ['amount' => $this->amount()]))
            ->line(__('It all happens on one screen: open a category, set the amounts with the sliders and send your allocation to REM.'))
            ->action(__('Allocate now'), route('investments.allocate'))
            ->line(__('You can turn these reminders off in your notification settings.'));
    }

    public function toWebPush(User $notifiable, Notification $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title(__('You have :amount to allocate', ['amount' => $this->amount()]))
            ->body(__('Choose the projects for it on one screen.'))
            ->icon('/apple-touch-icon.png')
            ->data(['url' => route('investments.allocate')]);
    }

    private function amount(): string
    {
        return Format::eur(Money::toEur($this->unallocatedCents));
    }
}
