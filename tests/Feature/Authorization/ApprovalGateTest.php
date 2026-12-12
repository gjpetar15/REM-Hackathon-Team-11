<?php

namespace Tests\Feature\Authorization;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ApprovalGateTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_login(): void
    {
        $this->get(route('dashboard'))->assertRedirect(route('login'));
        $this->get(route('account.pending'))->assertRedirect(route('login'));
    }

    public function test_approved_users_can_use_the_portal(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('dashboard'))
            ->assertOk();
    }

    public function test_a_pending_user_only_ever_reaches_the_pending_page(): void
    {
        $this->actingAs(User::factory()->pending()->create());

        foreach ([route('dashboard'), route('profile.edit'), route('security.edit'), route('admin.index')] as $url) {
            $this->get($url)->assertRedirect(route('account.pending'));
        }

        $this->get(route('account.pending'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('auth/account-pending'));
    }

    public function test_a_rejected_user_sees_the_declined_page_with_the_reason(): void
    {
        $this->actingAs(User::factory()->rejected('Please contact your REM advisor.')->create());

        $this->get(route('dashboard'))->assertRedirect(route('account.declined'));
        $this->get(route('account.pending'))->assertRedirect(route('account.declined'));

        $this->get(route('account.declined'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('auth/account-declined')
                ->where('reason', 'Please contact your REM advisor.'));
    }

    public function test_a_deactivated_user_is_signed_out(): void
    {
        $this->actingAs(User::factory()->deactivated()->create());

        $this->get(route('dashboard'))
            ->assertRedirect(route('login'))
            ->assertSessionHas('status');

        $this->assertGuest();
    }

    public function test_approved_users_skip_the_status_pages(): void
    {
        $this->actingAs(User::factory()->create());

        $this->get(route('account.pending'))->assertRedirect(route('dashboard'));
        $this->get(route('account.declined'))->assertRedirect(route('dashboard'));
    }

    public function test_only_an_allow_list_of_user_fields_reaches_the_browser(): void
    {
        $user = User::factory()->create(['phone' => '+389 70 000 000']);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.user.id', $user->id)
                ->where('auth.user.account_status', 'approved')
                ->missing('auth.user.phone')
                ->missing('auth.user.status_note')
                ->missing('auth.user.public_alias')
                ->missing('auth.user.two_factor_secret'));
    }
}
