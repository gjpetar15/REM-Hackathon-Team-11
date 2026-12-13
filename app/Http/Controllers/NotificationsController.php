<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Notifications\Concerns\SendsPushWhenEnabled;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Notifications\DatabaseNotification;
use Inertia\Inertia;

/**
 * The bell (task 18): the investor's in-app notifications, loaded by the
 * dropdown under the bell, and the notification settings on the profile
 * page (reminder emails, push on this device).
 */
class NotificationsController extends Controller
{
    use SendsPushWhenEnabled;

    private const SHOWN = 20;

    /** The old notifications page: the list now opens under the bell. */
    public function index(): RedirectResponse
    {
        return to_route('dashboard');
    }

    /**
     * The newest notifications for the bell's dropdown (JSON). Reading them
     * does not mark them read: the dropdown calls markRead() once shown.
     */
    public function feed(#[CurrentUser] User $user): JsonResponse
    {
        $notifications = $user->notifications()->latest()->limit(self::SHOWN)->get();

        return response()->json([
            'notifications' => $notifications->map(fn (DatabaseNotification $notification): array => [
                'id' => $notification->id,
                'data' => $notification->data,
                'unread' => $notification->read_at === null,
                'createdAt' => $notification->created_at?->toIso8601String(),
            ])->values(),
        ]);
    }

    public function markRead(#[CurrentUser] User $user): JsonResponse
    {
        $user->unreadNotifications()->update(['read_at' => now()]);

        return response()->json(['unread' => 0]);
    }

    /**
     * The settings block on the profile page.
     *
     * @return array{settings: array{emailReminders: bool}, push: array{available: bool, publicKey: string|null}}
     */
    public static function settingsFor(User $user): array
    {
        $publicKey = config('webpush.vapid.public_key');

        return [
            'settings' => ['emailReminders' => $user->email_reminders],
            'push' => [
                'available' => self::pushConfigured(),
                'publicKey' => self::pushConfigured() && is_string($publicKey) ? $publicKey : null,
            ],
        ];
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
