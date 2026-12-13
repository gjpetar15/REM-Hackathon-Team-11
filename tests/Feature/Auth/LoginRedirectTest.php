<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

class LoginRedirectTest extends TestCase
{
    use RefreshDatabase;

    private function signIn(User $user): TestResponse
    {
        return $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'password',
        ]);
    }

    public function test_admins_land_in_the_admin_area(): void
    {
        $this->signIn(User::factory()->admin()->create())
            ->assertRedirect(route('admin.index'))
            ->assertSessionHas('inertia.flash_data.entrance', true);
    }

    public function test_approved_investors_land_on_the_dashboard(): void
    {
        $this->signIn(User::factory()->create())
            ->assertRedirect(route('dashboard'))
            ->assertSessionHas('inertia.flash_data.entrance', true);
    }

    public function test_the_entrance_doors_play_on_the_first_page_after_signing_in_only(): void
    {
        $this->signIn(User::factory()->create());

        $this->get(route('dashboard'))
            ->assertInertia(fn ($page) => $page->hasFlash('entrance', true));

        $this->get(route('dashboard'))
            ->assertInertia(fn ($page) => $page->missingFlash('entrance'));
    }

    public function test_users_who_are_turned_away_get_no_entrance(): void
    {
        $this->signIn(User::factory()->rejected()->create())
            ->assertSessionMissing('inertia.flash_data.entrance');

        $this->signIn(User::factory()->deactivated()->create())
            ->assertSessionMissing('inertia.flash_data.entrance');
    }

    public function test_an_invited_user_who_has_not_accepted_yet_is_signed_out_with_a_hint(): void
    {
        $this->signIn(User::factory()->pending()->create())
            ->assertRedirect(route('login'))
            ->assertSessionHas('status', __('Your invitation has not been accepted yet. Use the link in the invitation email, or ask REM for a new one.'));

        $this->assertGuest();
    }

    public function test_rejected_users_land_on_the_declined_page(): void
    {
        $this->signIn(User::factory()->rejected()->create())
            ->assertRedirect(route('account.declined'));
    }

    public function test_a_deactivated_user_cannot_sign_in(): void
    {
        $this->signIn(User::factory()->deactivated()->create())
            ->assertRedirect(route('login'))
            ->assertSessionHas('status', __('Your account has been deactivated. Please contact REM.'));

        $this->assertGuest();
    }

    public function test_a_wrong_password_gets_the_same_generic_message_as_an_unknown_email(): void
    {
        $user = User::factory()->create();

        $this->post(route('login.store'), ['email' => $user->email, 'password' => 'wrong-password'])
            ->assertSessionHasErrors(['email' => __('auth.failed')]);

        $this->post(route('login.store'), ['email' => 'nobody@example.com', 'password' => 'wrong-password'])
            ->assertSessionHasErrors(['email' => __('auth.failed')]);

        $this->assertGuest();
    }
}
