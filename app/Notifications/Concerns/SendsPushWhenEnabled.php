<?php

namespace App\Notifications\Concerns;

use App\Models\User;
use NotificationChannels\WebPush\WebPushChannel;

/**
 * Push goes out only when the server has VAPID keys (config/webpush.php) and
 * the investor turned push on for at least one device.
 */
trait SendsPushWhenEnabled
{
    /**
     * @return list<class-string>
     */
    protected function pushChannels(User $notifiable): array
    {
        if (! self::pushConfigured() || ! $notifiable->pushSubscriptions()->exists()) {
            return [];
        }

        return [WebPushChannel::class];
    }

    public static function pushConfigured(): bool
    {
        return filled(config('webpush.vapid.public_key')) && filled(config('webpush.vapid.private_key'));
    }
}
