<?php

namespace Tests\Feature\Notifications;

use App\Models\User;
use App\Notifications\UnallocatedFundsReminder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Task 18: the bell. In-app notifications open in a dropdown (a JSON feed,
 * marked read once shown) and the settings live on the profile page.
 */
class NotificationsPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_bell_feed_lists_only_the_investors_own_notifications_and_leaves_them_unread(): void
    {
        $investor = User::factory()->create();
        $investor->notifyNow(new UnallocatedFundsReminder(5000000), ['database']);
        User::factory()->create()->notifyNow(new UnallocatedFundsReminder(123400), ['database']);

        $this->actingAs($investor)
            ->getJson(route('notifications.feed'))
            ->assertOk()
            ->assertJsonCount(1, 'notifications')
            ->assertJsonPath('notifications.0.data.kind', 'unallocated_reminder')
            ->assertJsonPath('notifications.0.data.amountEur', 50000)
            ->assertJsonPath('notifications.0.unread', true);

        $this->assertSame(1, $investor->unreadNotifications()->count());
    }

    public function test_marking_the_notifications_read_clears_the_bell(): void
    {
        $investor = User::factory()->create();
        $investor->notifyNow(new UnallocatedFundsReminder(5000000), ['database']);

        $this->actingAs($investor)
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page->where('notificationsUnread', 1));

        $this->postJson(route('notifications.read'))
            ->assertOk()
            ->assertJsonPath('unread', 0);

        $this->assertSame(0, $investor->unreadNotifications()->count());
        $this->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page->where('notificationsUnread', 0));
    }

    public function test_the_old_notifications_page_goes_to_the_dashboard(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('notifications.index'))
            ->assertRedirect(route('dashboard'));
    }

    public function test_the_profile_page_holds_the_notification_settings(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('profile.show'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('profile/show')
                ->where('notifications.settings.emailReminders', true)
                ->where('notifications.push.available', false)
                ->where('notifications.push.publicKey', null));
    }

    public function test_the_investor_can_turn_reminder_emails_off(): void
    {
        $investor = User::factory()->create();

        $this->actingAs($investor)
            ->from(route('profile.show'))
            ->patch(route('notifications.settings.update'), ['email_reminders' => false])
            ->assertRedirect(route('profile.show'));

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

    public function test_guests_and_invited_accounts_cannot_read_notifications(): void
    {
        $this->getJson(route('notifications.feed'))->assertUnauthorized();
        $this->postJson(route('notifications.read'))->assertUnauthorized();

        $this->actingAs(User::factory()->pending()->create())
            ->get(route('notifications.feed'))
            ->assertRedirect(route('login'));
    }
}
