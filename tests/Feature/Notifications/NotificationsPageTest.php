<?php

namespace Tests\Feature\Notifications;

use App\Models\User;
use App\Notifications\UnallocatedFundsReminder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Task 18: the bell. In-app notifications, read when the page is opened,
 * and the investor's notification settings.
 */
class NotificationsPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_opening_the_page_lists_the_notifications_and_marks_them_read(): void
    {
        $investor = User::factory()->create();
        $investor->notifyNow(new UnallocatedFundsReminder(5000000), ['database']);
        User::factory()->create()->notifyNow(new UnallocatedFundsReminder(123400), ['database']);

        $this->actingAs($investor)
            ->get(route('notifications.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('notifications/index')
                ->has('notifications', 1)
                ->where('notifications.0.data.kind', 'unallocated_reminder')
                ->where('notifications.0.data.amountEur', 50000)
                ->where('notifications.0.unread', true)
                ->where('settings.emailReminders', true)
                ->where('push.available', false)
                ->where('push.publicKey', null));

        $this->assertSame(0, $investor->unreadNotifications()->count());

        $this->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page->where('notificationsUnread', 0));
    }

    public function test_the_investor_can_turn_reminder_emails_off(): void
    {
        $investor = User::factory()->create();

        $this->actingAs($investor)
            ->patch(route('notifications.settings.update'), ['email_reminders' => false])
            ->assertRedirect();

        $this->assertFalse($investor->refresh()->email_reminders);
    }

    public function test_a_device_can_subscribe_and_unsubscribe_from_push(): void
    {
        $investor = User::factory()->create();
        $endpoint = 'https://fcm.googleapis.com/fcm/send/abc123';

        $this->actingAs($investor)
            ->post(route('notifications.push.subscribe'), [
                'endpoint' => $endpoint,
                'keys' => ['p256dh' => 'public-key', 'auth' => 'auth-token'],
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('push_subscriptions', [
            'subscribable_id' => $investor->id,
            'endpoint' => $endpoint,
            'public_key' => 'public-key',
        ]);

        $this->post(route('notifications.push.subscribe'), ['endpoint' => 'http://insecure.example.test', 'keys' => ['p256dh' => 'x', 'auth' => 'y']])
            ->assertSessionHasErrors('endpoint');

        $this->delete(route('notifications.push.unsubscribe'), ['endpoint' => $endpoint])->assertRedirect();
        $this->assertDatabaseMissing('push_subscriptions', ['endpoint' => $endpoint]);
    }

    public function test_guests_and_invited_accounts_cannot_open_notifications(): void
    {
        $this->get(route('notifications.index'))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->pending()->create())
            ->get(route('notifications.index'))
            ->assertRedirect(route('login'));
    }
}
