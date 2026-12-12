<?php

namespace Tests\Feature\Shell;

use App\Enums\Locale;
use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * MK / EN language switch (task 06): persisted per user, shared with the
 * frontend, and applied to Laravel's own messages.
 */
class LocaleTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['app.locale' => 'mk']);
    }

    public function test_macedonian_is_the_default_for_guests(): void
    {
        $this->get(route('login'))
            ->assertInertia(fn (Assert $page) => $page->where('locale', 'mk'));
    }

    public function test_a_guest_can_switch_the_language_for_the_session(): void
    {
        $this->from(route('login'))
            ->put(route('locale.update'), ['locale' => 'en'])
            ->assertRedirect(route('login'));

        $this->get(route('login'))
            ->assertInertia(fn (Assert $page) => $page->where('locale', 'en'));
    }

    public function test_switching_the_language_is_saved_to_the_user(): void
    {
        $user = User::factory()->create(['locale' => Locale::Mk]);

        $this->actingAs($user)
            ->from(route('dashboard'))
            ->put(route('locale.update'), ['locale' => 'en'])
            ->assertRedirect(route('dashboard'));

        $this->assertSame(Locale::En, $user->fresh()->locale);
    }

    public function test_the_saved_language_applies_on_every_request(): void
    {
        $user = User::factory()->create(['locale' => Locale::En]);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page->where('locale', 'en'));
    }

    public function test_only_supported_languages_are_accepted(): void
    {
        $user = User::factory()->create(['locale' => Locale::Mk]);

        $this->actingAs($user)
            ->put(route('locale.update'), ['locale' => 'de'])
            ->assertSessionHasErrors('locale');

        $this->assertSame(Locale::Mk, $user->fresh()->locale);
    }

    public function test_validation_messages_follow_the_language(): void
    {
        $this->post(route('register.store'), [])
            ->assertSessionHasErrors(['email' => 'Полето е-пошта е задолжително.']);

        $this->put(route('locale.update'), ['locale' => 'en']);

        $this->post(route('register.store'), [])
            ->assertSessionHasErrors(['email' => 'The email field is required.']);
    }

    public function test_a_new_account_keeps_the_language_chosen_before_sign_up(): void
    {
        $this->put(route('locale.update'), ['locale' => 'en']);

        $this->post(route('register.store'), [
            'name' => 'Ana Petrovska',
            'email' => 'ana@example.com',
            'password' => 'Str0ng!Passw0rd#2026',
            'password_confirmation' => 'Str0ng!Passw0rd#2026',
        ]);

        $this->assertSame(Locale::En, User::where('email', 'ana@example.com')->firstOrFail()->locale);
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
