<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Notifications\Concerns\SendsPushWhenEnabled;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Notifications\DatabaseNotification;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The bell (task 18): the investor's in-app notifications and their
 * notification settings (reminder emails, push on this device). Opening the
 * page marks everything as read.
 */
class NotificationsController extends Controller
{
    use SendsPushWhenEnabled;

    private const SHOWN = 50;

    public function index(#[CurrentUser] User $user): Response
    {
        $notifications = $user->notifications()->latest()->limit(self::SHOWN)->get();

        $page = Inertia::render('notifications/index', [
            'notifications' => $notifications->map(fn (DatabaseNotification $notification): array => [
                'id' => $notification->id,
                'data' => $notification->data,
                'unread' => $notification->read_at === null,
                'createdAt' => $notification->created_at?->toIso8601String(),
            ])->values(),
            'settings' => [
                'emailReminders' => $user->email_reminders,
            ],
            'push' => [
                'available' => self::pushConfigured(),
                'publicKey' => self::pushConfigured() ? config('webpush.vapid.public_key') : null,
            ],
        ]);

        $user->unreadNotifications()->update(['read_at' => now()]);

        return $page;
    }

    public function updateSettings(Request $request, #[CurrentUser] User $user): RedirectResponse
    {
        $validated = $request->validate([
            'email_reminders' => ['required', 'boolean'],
        ]);

        $user->forceFill(['email_reminders' => $validated['email_reminders']])->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Your notification settings were saved.')]);

        return back();
    }

    /**
     * Store this browser's push subscription (from PushManager.subscribe()).
     */
    public function subscribe(Request $request, #[CurrentUser] User $user): RedirectResponse
    {
        $validated = $request->validate([
            'endpoint' => ['required', 'url:https', 'max:1024'],
            'keys.p256dh' => ['required', 'string', 'max:255'],
            'keys.auth' => ['required', 'string', 'max:255'],
        ]);

        $user->updatePushSubscription(
            $validated['endpoint'],
            $validated['keys']['p256dh'],
            $validated['keys']['auth'],
            'aes128gcm',
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Push notifications are on for this device.')]);

        return back();
    }

    public function unsubscribe(Request $request, #[CurrentUser] User $user): RedirectResponse
    {
        $validated = $request->validate([
            'endpoint' => ['required', 'string', 'max:1024'],
        ]);

        $user->deletePushSubscription($validated['endpoint']);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Push notifications are off for this device.')]);

        return back();
    }
}
