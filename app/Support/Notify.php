<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Notifications\Notification;
use Throwable;

/**
 * Sends a notification without letting a mail or push outage break the
 * action that triggered it (confirming an allocation, recording a payment).
 * Notifications list the database channel first, so the in-app notification
 * is stored even when a later channel fails; the failure is reported.
 */
final class Notify
{
    public static function send(User $user, Notification $notification): bool
    {
        try {
            $user->notify($notification);

            return true;
        } catch (Throwable $exception) {
            report($exception);

            return false;
        }
    }
}
