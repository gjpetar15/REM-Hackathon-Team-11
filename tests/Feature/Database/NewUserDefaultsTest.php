<?php

namespace Tests\Feature\Database;

use App\Enums\AccountStatus;
use App\Enums\Role;
use App\Enums\Visibility;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Fortify\Features;
use Tests\TestCase;

class NewUserDefaultsTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_sign_up_is_always_a_pending_investor_whatever_the_request_says(): void
    {
        $this->skipUnlessFortifyHas(Features::registration());

        $this->post(route('register.store'), [
            'name' => 'Sneaky User',
            'email' => 'sneaky@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'privacy' => 'on',
            'role' => 'admin',
            'account_status' => 'approved',
            'public_alias' => '1',
        ]);

        $user = User::where('email', 'sneaky@example.com')->firstOrFail();

        $this->assertSame(Role::Investor, $user->role);
        $this->assertSame(AccountStatus::Pending, $user->account_status);
        $this->assertSame(Visibility::Anonymous, $user->visibility);
        $this->assertMatchesRegularExpression('/^\d{5}$/', (string) $user->public_alias);
    }

    public function test_role_status_and_alias_cannot_be_mass_assigned(): void
    {
        $user = User::create([
            'name' => 'Test',
            'email' => 'test@example.com',
            'password' => 'password',
            'role' => 'admin',
            'account_status' => 'approved',
            'public_alias' => 'chosen-by-user',
        ])->fresh();

        $this->assertNotNull($user);
        $this->assertSame(Role::Investor, $user->role);
        $this->assertSame(AccountStatus::Pending, $user->account_status);
        $this->assertNotSame('chosen-by-user', $user->public_alias);
    }

    public function test_every_user_gets_a_unique_alias(): void
    {
        $aliases = User::factory()->count(20)->create()->pluck('public_alias');

        $this->assertCount(20, $aliases->filter()->unique());
    }
}
