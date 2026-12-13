<?php

namespace App\Notifications;

use App\Enums\Role;
use App\Models\User;
use App\Support\Format;
use Carbon\CarbonInterface;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * The invitation email with the one-time link to set a password (task 18).
 * Sent in the investor's language (User::preferredLocale).
 */
class InvestorInvitation extends Notification
{
    public function __construct(public readonly string $url, public readonly CarbonInterface $expiresAt) {}

    /**
     * @return list<string>
     */
    public function via(User $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(User $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject(__('Your invitation to REM INVEST'))
            ->greeting(__('Hello :name,', ['name' => $notifiable->name]))
            ->line($notifiable->role === Role::Admin
                ? __('REM has invited you to manage REM INVEST as an administrator.')
                : __('REM has invited you to the REM INVEST private investor portal.'))
            ->line($notifiable->role === Role::Admin
                ? __('Set your password to activate your account.')
                : __('Set your password to activate your account and see your investments.'))
            ->action(__('Accept the invitation'), $this->url)
            ->line(__('This invitation is valid until :date.', ['date' => Format::date($this->expiresAt)]))
            ->line(__('If you were not expecting this invitation, you can ignore this email.'));
    }
}
