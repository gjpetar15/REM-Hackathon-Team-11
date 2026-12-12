<?php

namespace Tests\Feature\Authorization;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminAreaTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_sent_to_login(): void
    {
        $this->get(route('admin.index'))->assertRedirect(route('login'));
    }

    public function test_investors_cannot_open_the_admin_area(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('admin.index'))
            ->assertForbidden();
    }

    public function test_an_admin_whose_account_is_not_approved_is_stopped_by_the_gate(): void
    {
        $this->actingAs(User::factory()->admin()->pending()->create())
            ->get(route('admin.index'))
            ->assertRedirect(route('account.pending'));
    }

    public function test_approved_admins_can_open_the_admin_area(): void
    {
        $this->actingAs(User::factory()->admin()->create())
            ->get(route('admin.index'))
            ->assertOk();
    }
}
