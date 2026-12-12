<?php

namespace Tests\Feature\Shell;

use App\Enums\Locale;
use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

/**
 * The language also applies to Laravel's own messages (task 06). Switching,
 * saving and the default language are covered by tests/Feature/LocaleTest.php.
 */
class LocaleTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['app.locale' => 'mk']);
    }

    public function test_validation_messages_follow_the_language(): void
    {
        $this->post(route('register.store'), [])
            ->assertSessionHasErrors(['email' => 'Полето е-пошта е задолжително.']);

        $this->post(route('locale.update'), ['locale' => 'en']);

        $this->post(route('register.store'), [])
            ->assertSessionHasErrors(['email' => 'The email field is required.']);
    }

    public function test_emails_are_sent_in_the_users_language(): void
    {
        Notification::fake();

        $user = User::factory()->unverified()->create(['locale' => Locale::Mk]);
        $user->sendEmailVerificationNotification();

        Notification::assertSentTo($user, VerifyEmail::class, function (VerifyEmail $notification, array $channels, User $notifiable, ?string $locale) {
            return $locale === 'mk';
        });
    }
}
