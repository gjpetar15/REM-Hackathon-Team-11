<?php

namespace Tests\Feature\Notifications;

use App\Models\Allocation;
use App\Models\Payment;
use App\Models\User;
use App\Notifications\UnallocatedFundsReminder;
use App\Support\UnallocatedReminders;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use Tests\TestCase;

/**
 * Task 18: reminders about unallocated money must help, not spam. First one
 * after 3 days, then at most weekly, at most 3 per episode.
 */
class RemindersTest extends TestCase
{
    use RefreshDatabase;

    private function investorWithFreeMoney(array $attributes = []): User
    {
        $investor = User::factory()->create($attributes);
        Payment::factory()->for($investor, 'investor')->create(['amount_eur' => 50000]);
        UnallocatedReminders::restart($investor);

        return $investor->refresh();
    }

    private function runReminders(): void
    {
        $this->artisan('reminders:unallocated')->assertSuccessful();
    }

    public function test_reminders_follow_the_schedule_and_stop_after_three(): void
    {
        Notification::fake();
        $investor = $this->investorWithFreeMoney();

        $sentAfter = [];
        foreach ([1, 2, 3, 4, 9, 10, 16, 17, 24, 40] as $day) {
            $this->travelTo($investor->unallocated_since->addDays($day)->addMinute());
            $before = Notification::sent($investor, UnallocatedFundsReminder::class)->count();
            $this->runReminders();

            if (Notification::sent($investor, UnallocatedFundsReminder::class)->count() > $before) {
                $sentAfter[] = $day;
            }
        }

        $this->assertSame([3, 10, 17], $sentAfter);
        Notification::assertSentTo(
            $investor,
            UnallocatedFundsReminder::class,
            fn (UnallocatedFundsReminder $notification, array $channels) => $notification->unallocatedCents === 5000000
                && $channels === ['database', 'mail'],
        );
    }

    public function test_investors_who_turned_reminder_emails_off_only_get_the_in_app_notification(): void
    {
        Notification::fake();
        $investor = $this->investorWithFreeMoney(['email_reminders' => false]);

        $this->travel(3)->days();
        $this->runReminders();

        Notification::assertSentTo($investor, UnallocatedFundsReminder::class, fn ($notification, array $channels) => $channels === ['database']);
    }

    public function test_push_is_added_only_with_vapid_keys_and_a_subscribed_device(): void
    {
        Notification::fake();
        $investor = $this->investorWithFreeMoney();
        $investor->updatePushSubscription('https://push.example.test/abc', 'key', 'token', 'aes128gcm');

        $this->travel(3)->days();
        $this->runReminders();
        Notification::assertSentTo($investor, UnallocatedFundsReminder::class, fn ($notification, array $channels) => ! in_array(WebPushChannel::class, $channels, true));

        config(['webpush.vapid.public_key' => 'public', 'webpush.vapid.private_key' => 'private']);
        $this->travel(7)->days();
        $this->runReminders();
        Notification::assertSentTo($investor, UnallocatedFundsReminder::class, fn ($notification, array $channels) => in_array(WebPushChannel::class, $channels, true));
    }

    public function test_allocating_everything_ends_the_reminders(): void
    {
        Notification::fake();
        $investor = $this->investorWithFreeMoney();
        Allocation::factory()->for($investor, 'investor')->create(['amount_eur' => 50000]);

        $this->travel(3)->days();
        $this->runReminders();

        Notification::assertNothingSentTo($investor);
        $this->assertNull($investor->refresh()->unallocated_since);
    }

    public function test_new_money_starts_a_new_episode(): void
    {
        $investor = $this->investorWithFreeMoney();
        $investor->forceFill(['reminders_sent' => 3, 'last_reminded_at' => now()])->save();

        $this->travel(30)->days();
        UnallocatedReminders::restart($investor);

        $investor->refresh();
        $this->assertSame(0, $investor->reminders_sent);
        $this->assertNull($investor->last_reminded_at);
        $this->assertTrue($investor->unallocated_since?->isToday());
    }

    public function test_invited_and_deactivated_investors_are_not_reminded(): void
    {
        Notification::fake();
        foreach ([User::factory()->invited(), User::factory()->deactivated()] as $factory) {
            $investor = $factory->create(['unallocated_since' => now()->subDays(10)]);
            Payment::factory()->for($investor, 'investor')->create();
        }

        $this->runReminders();

        Notification::assertNothingSent();
    }
}
