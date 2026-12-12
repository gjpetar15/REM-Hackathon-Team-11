<?php

namespace Tests\Feature\Profile;

use App\Enums\AccountStatus;
use App\Enums\Role;
use App\Enums\Visibility;
use App\Http\Resources\PublicInvestorResource;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Profile & privacy (brief §03): the investor chooses whether other
 * investors see their name or the anonymous alias; nothing else about the
 * account can change from here.
 */
class ProfilePrivacyTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_profile_shows_the_alias_preview_for_a_new_anonymous_investor(): void
    {
        $user = User::factory()->create(['name' => 'Ana Trajkovska']);

        $this->assertSame(Visibility::Anonymous, $user->visibility);

        $this->actingAs($user)
            ->get(route('profile.show'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('profile/show')
                ->where('publicAlias', $user->public_alias)
                ->where('publicDisplayName', (new PublicInvestorResource($user))->resolve()['display_name'])
                ->where('auth.user.visibility', 'anonymous')
            );
    }

    public function test_changing_visibility_persists_and_the_public_name_follows(): void
    {
        $user = User::factory()->create(['name' => 'Ana Trajkovska']);

        $this->actingAs($user)
            ->from(route('profile.show'))
            ->patch(route('profile.visibility.update'), ['visibility' => 'visible'])
            ->assertRedirect(route('profile.show'));

        $this->assertSame(Visibility::Visible, $user->fresh()->visibility);
        $this->assertSame('Ana Trajkovska', (new PublicInvestorResource($user->fresh()))->resolve()['display_name']);

        $this->actingAs($user->fresh())
            ->get(route('profile.show'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.user.visibility', 'visible')
                ->where('publicDisplayName', 'Ana Trajkovska')
            );

        $this->patch(route('profile.visibility.update'), ['visibility' => 'anonymous']);

        $this->assertSame(Visibility::Anonymous, $user->fresh()->visibility);
        $this->assertStringContainsString(
            (string) $user->public_alias,
            (new PublicInvestorResource($user->fresh()))->resolve()['display_name'],
        );
    }

    public function test_only_known_visibility_values_are_accepted(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->patch(route('profile.visibility.update'), ['visibility' => 'public'])
            ->assertSessionHasErrors('visibility');

        $this->assertSame(Visibility::Anonymous, $user->fresh()->visibility);
    }

    public function test_the_investor_can_change_their_name(): void
    {
        $user = User::factory()->create(['name' => 'Ana Trajkovska']);

        $this->actingAs($user)
            ->patch(route('profile.name.update'), ['name' => 'Ana Petrovska'])
            ->assertRedirect(route('profile.show'))
            ->assertSessionHasNoErrors();

        $this->assertSame('Ana Petrovska', $user->fresh()->name);
    }

    public function test_the_name_is_validated(): void
    {
        $user = User::factory()->create(['name' => 'Ana Trajkovska']);

        $this->actingAs($user)
            ->patch(route('profile.name.update'), ['name' => ''])
            ->assertSessionHasErrors('name');

        $this->actingAs($user)
            ->patch(route('profile.name.update'), ['name' => str_repeat('a', 256)])
            ->assertSessionHasErrors('name');

        $this->assertSame('Ana Trajkovska', $user->fresh()->name);
    }

    public function test_role_status_alias_and_email_cannot_be_changed_through_the_profile(): void
    {
        $user = User::factory()->create(['email' => 'ana@example.test']);
        $alias = $user->public_alias;
        $sneaky = [
            'role' => 'admin',
            'account_status' => 'approved',
            'public_alias' => '00001',
            'email' => 'other@example.test',
            'status_note' => 'Approved by myself',
        ];

        $this->actingAs($user)->patch(route('profile.name.update'), ['name' => 'Ana', ...$sneaky]);
        $this->actingAs($user)->patch(route('profile.visibility.update'), ['visibility' => 'visible', ...$sneaky]);

        $user->refresh();

        $this->assertSame('Ana', $user->name);
        $this->assertSame(Visibility::Visible, $user->visibility);
        $this->assertSame(Role::Investor, $user->role);
        $this->assertSame(AccountStatus::Approved, $user->account_status);
        $this->assertSame($alias, $user->public_alias);
        $this->assertSame('ana@example.test', $user->email);
        $this->assertNull($user->status_note);
    }

    public function test_the_profile_is_behind_login_and_the_approval_gate(): void
    {
        $this->get(route('profile.show'))->assertRedirect(route('login'));
        $this->patch(route('profile.visibility.update'), ['visibility' => 'visible'])->assertRedirect(route('login'));

        $this->actingAs(User::factory()->pending()->create())
            ->get(route('profile.show'))
            ->assertRedirect(route('account.pending'));
    }
}
