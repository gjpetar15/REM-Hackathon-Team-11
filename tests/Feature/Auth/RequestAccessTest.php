<?php

namespace Tests\Feature\Auth;

use App\Enums\AccountStatus;
use App\Enums\Locale;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Fortify\Features;
use Tests\TestCase;

class RequestAccessTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->skipUnlessFortifyHas(Features::registration());
    }

    /**
     * @return array<string, string>
     */
    private function payload(array $overrides = []): array
    {
        return array_merge([
            'name' => 'Marija Petrovska',
            'email' => 'marija@example.com',
            'phone' => '+389 70 123 456',
            'password' => 'password',
            'privacy' => 'on',
        ], $overrides);
    }

    public function test_a_visitor_can_request_access_and_lands_on_request_received(): void
    {
        $response = $this->followingRedirects()->post(route('register.store'), $this->payload());

        // Email not confirmed yet → "Request received, confirm your email".
        $response->assertInertia(fn (Assert $page) => $page->component('auth/verify-email'));

        $user = User::where('email', 'marija@example.com')->sole();
        $this->assertSame('+389 70 123 456', $user->phone);
        $this->assertNotNull($user->privacy_accepted_at);
        $this->assertSame(AccountStatus::Pending, $user->account_status);
        $this->assertSame(Locale::Mk, $user->locale);
    }

    public function test_after_confirming_the_email_a_new_user_only_sees_the_pending_page(): void
    {
        $this->post(route('register.store'), $this->payload());
        $user = User::where('email', 'marija@example.com')->sole();
        $user->markEmailAsVerified();
        $this->actingAs($user);

        $this->get(route('dashboard'))->assertRedirect(route('account.pending'));
        $this->get(route('account.pending'))->assertInertia(fn (Assert $page) => $page
            ->component('auth/account-pending')
            ->where('name', 'Marija Petrovska')
            ->where('email', 'marija@example.com')
            ->whereType('requestedAt', 'string'));
    }

    public function test_privacy_consent_is_required(): void
    {
        $this->post(route('register.store'), $this->payload(['privacy' => '']))
            ->assertSessionHasErrors('privacy');

        $this->assertDatabaseCount('users', 0);
    }

    public function test_phone_is_optional_but_must_look_like_a_phone_number(): void
    {
        $this->post(route('register.store'), $this->payload(['phone' => 'call me maybe']))
            ->assertSessionHasErrors('phone');

        $this->post(route('register.store'), $this->payload(['phone' => '']))
            ->assertSessionHasNoErrors();

        $this->assertNull(User::where('email', 'marija@example.com')->sole()->phone);
    }

    public function test_password_needs_at_least_8_characters_and_no_confirmation(): void
    {
        $this->post(route('register.store'), $this->payload(['password' => 'short']))
            ->assertSessionHasErrors('password');

        $this->post(route('register.store'), $this->payload())
            ->assertSessionHasNoErrors();
    }

    public function test_the_ui_language_at_sign_up_becomes_the_users_language(): void
    {
        $this->withSession(['locale' => 'en'])
            ->post(route('register.store'), $this->payload());

        $this->assertSame(Locale::En, User::where('email', 'marija@example.com')->sole()->locale);
    }

    public function test_sign_ups_are_rate_limited_per_ip(): void
    {
        for ($i = 0; $i < 10; $i++) {
            $this->post(route('register.store'), $this->payload(['privacy' => '']));
        }

        $this->post(route('register.store'), $this->payload())
            ->assertSessionHasErrors(['email' => __('Too many sign-up attempts. Please try again later.')]);

        $this->assertDatabaseCount('users', 0);
    }
}
