<?php

namespace App\Notifications;

use App\Domain\Portfolio\Money;
use App\Models\Allocation;
use App\Models\User;
use App\Notifications\Concerns\SendsPushWhenEnabled;
use App\Support\Format;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * REM confirmed an allocation; it is locked from now on (task 18).
 */
class AllocationConfirmed extends Notification
{
    use SendsPushWhenEnabled;

    public function __construct(public readonly Allocation $allocation) {}

    /**
     * @return list<string>
     */
    public function via(User $notifiable): array
    {
        return ['database', 'mail', ...$this->pushChannels($notifiable)];
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(User $notifiable): array
    {
        return [
            'kind' => 'allocation_confirmed',
            'projectName' => $this->allocation->project->name,
            'projectSlug' => $this->allocation->project->slug,
            'amountEur' => $this->amount(),
        ];
    }

    public function toMail(User $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject(__('Your allocation was confirmed'))
            ->greeting(__('Hello :name,', ['name' => $notifiable->name]))
            ->line(__('REM confirmed your allocation of :amount to :project.', $this->replacements()))
            ->line(__('Confirmed allocations are locked and can no longer be moved.'))
            ->action(__('View my investments'), route('investments.index'));
    }

    public function toWebPush(User $notifiable, Notification $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title(__('Your allocation was confirmed'))
            ->body(__('REM confirmed your allocation of :amount to :project.', $this->replacements()))
            ->icon('/apple-touch-icon.png')
            ->data(['url' => route('investments.index')]);
    }

    private function amount(): float
    {
        return Money::toEur(Money::toCents($this->allocation->amount_eur));
    }

    /**
     * @return array<string, string>
     */
    private function replacements(): array
    {
        return ['amount' => Format::eur($this->amount()), 'project' => $this->allocation->project->name];
    }
}
