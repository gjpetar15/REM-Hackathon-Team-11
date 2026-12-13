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
 * REM declined an allocation; its money is unallocated again (task 18).
 */
class AllocationDeclined extends Notification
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
            'kind' => 'allocation_declined',
            'projectName' => $this->allocation->project->name,
            'projectSlug' => $this->allocation->project->slug,
            'amountEur' => $this->amount(),
            'reason' => $this->allocation->decline_reason,
        ];
    }

    public function toMail(User $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject(__('Your allocation was declined'))
            ->greeting(__('Hello :name,', ['name' => $notifiable->name]))
            ->line(__('REM declined your allocation of :amount to :project.', $this->replacements()))
            ->line(__('Reason: :reason', ['reason' => (string) $this->allocation->decline_reason]))
            ->line(__('The money is unallocated again, so you can put it on another project.'))
            ->action(__('Allocate the money'), route('investments.allocate'));
    }

    public function toWebPush(User $notifiable, Notification $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title(__('Your allocation was declined'))
            ->body(__('REM declined your allocation of :amount to :project.', $this->replacements()))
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
