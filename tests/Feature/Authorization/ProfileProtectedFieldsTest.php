<?php

namespace Tests\Feature\Authorization;

use App\Enums\AccountStatus;
use App\Enums\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProfileProtectedFieldsTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_user_cannot_change_their_role_status_or_alias_through_the_profile_form(): void
    {
        $user = User::factory()->create();
        $alias = $user->public_alias;

        $this->actingAs($user)
            ->patch(route('profile.update'), [
                'name' => 'New Name',
                'email' => $user->email,
                'role' => 'admin',
                'account_status' => 'approved',
                'public_alias' => '00001',
                'status_note' => 'Approved by myself',
            ])
            ->assertSessionHasNoErrors();

        $user->refresh();

        $this->assertSame('New Name', $user->name);
        $this->assertSame(Role::Investor, $user->role);
        $this->assertSame(AccountStatus::Approved, $user->account_status);
        $this->assertSame($alias, $user->public_alias);
        $this->assertNull($user->status_note);
    }
}
