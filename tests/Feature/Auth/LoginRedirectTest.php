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
            ->assertRedirect(route('admin.index'));
    }

    public function test_approved_investors_land_on_the_dashboard(): void
    {
        $this->signIn(User::factory()->create())
            ->assertRedirect(route('dashboard'));
    }

    public function test_pending_users_land_on_the_pending_page(): void
    {
        $this->signIn(User::factory()->pending()->create())
            ->assertRedirect(route('account.pending'));

        $this->assertAuthenticated();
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
