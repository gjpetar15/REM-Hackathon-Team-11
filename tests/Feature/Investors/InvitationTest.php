<?php

namespace Tests\Feature\Investors;

use App\Actions\Investors\AcceptInvitation;
use App\Actions\Investors\SendInvitation;
use App\Enums\AccountStatus;
use App\Enums\AuditAction;
use App\Enums\Role;
use App\Models\AuditLog;
use App\Models\User;
use App\Notifications\InvestorInvitation;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Task 18: registration is by invitation only. An admin creates the
 * investor with the first payment; the investor sets a password through a
 * one-time link.
 */
class InvitationTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array<string, string>
     */
    private function newInvestor(array $overrides = []): array
    {
        return [
            'role' => 'investor',
            'name' => 'Marija Petrovska',
            'email' => 'Marija@Primer.mk',
            'phone' => '+389 70 123 456',
            'locale' => 'mk',
            'amount_eur' => '150000',
            'paid_on' => now()->toDateString(),
            'reference' => 'REM-2026-200',
            ...$overrides,
        ];
    }

    private function invitationUrlFor(User $investor): string
    {
        $url = null;

        Notification::assertSentTo($investor, InvestorInvitation::class, function (InvestorInvitation $notification) use (&$url): bool {
            $url = $notification->url;

            return true;
        });

        $this->assertIsString($url);

        return $url;
    }

    public function test_an_admin_creates_an_investor_with_the_first_payment_and_the_invitation_is_emailed(): void
    {
        Notification::fake();
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)->post(route('admin.users.store'), $this->newInvestor());

        $investor = User::where('email', 'marija@primer.mk')->firstOrFail();
        $response->assertRedirect(route('admin.users.show', $investor))
            ->assertSessionHas('inertia.flash_data.invitation.emailSent', true);

        $this->assertSame(AccountStatus::Pending, $investor->account_status);
        $this->assertNull($investor->email_verified_at);
        $this->assertNull($investor->privacy_accepted_at);
        $this->assertSame($admin->id, $investor->invited_by);
        $this->assertNotNull($investor->invited_at);
        $this->assertDatabaseHas('payments', [
            'investor_id' => $investor->id,
            'amount_eur' => '150000.00',
            'reference' => 'REM-2026-200',
            'created_by' => $admin->id,
        ]);

        $url = $this->invitationUrlFor($investor);
        $this->assertStringContainsString('/invitation/', $url);
        $this->assertStringContainsString('email=marija%40primer.mk', $url);

        $this->assertSame(1, AuditLog::where('auditable_type', 'user')->where('auditable_id', $investor->id)->where('action', AuditAction::Created)->where('actor_id', $admin->id)->count());
        $this->assertSame(1, AuditLog::where('auditable_type', 'payment')->where('action', AuditAction::Created)->where('actor_id', $admin->id)->count());
    }

    public function test_an_email_that_already_has_an_account_is_refused_whatever_its_case(): void
    {
        Notification::fake();
        User::factory()->create(['email' => 'marija@primer.mk']);

        $this->actingAs(User::factory()->admin()->create())
            ->post(route('admin.users.store'), $this->newInvestor())
            ->assertSessionHasErrors('email');

        $this->assertSame(1, User::where('email', 'marija@primer.mk')->count());
        Notification::assertNothingSent();
    }

    public function test_the_first_payment_and_basic_fields_are_validated(): void
    {
        $this->actingAs(User::factory()->admin()->create())
            ->post(route('admin.users.store'), $this->newInvestor([
                'amount_eur' => '0',
                'paid_on' => now()->addDay()->toDateString(),
                'locale' => 'de',
            ]))
            ->assertSessionHasErrors(['amount_eur', 'paid_on', 'locale']);

        $this->assertDatabaseMissing('users', ['email' => 'marija@primer.mk']);
    }

    public function test_an_admin_creates_another_admin_with_only_a_name_an_email_and_the_language(): void
    {
        Notification::fake();
        $admin = User::factory()->admin()->create();

        // No payment and no phone: admins do not invest. Stray payment fields are ignored.
        $response = $this->actingAs($admin)->post(route('admin.users.store'), [
            'role' => 'admin',
            'name' => 'Petra Ilievska',
            'email' => 'petra@rem.mk',
            'locale' => 'en',
            'amount_eur' => '0',
        ]);

        $newAdmin = User::where('email', 'petra@rem.mk')->firstOrFail();
        $response->assertSessionHasNoErrors()->assertRedirect(route('admin.users.show', $newAdmin));
        $this->assertSame(Role::Admin, $newAdmin->role);
        $this->assertSame(AccountStatus::Pending, $newAdmin->account_status);
        $this->assertSame(0, $newAdmin->payments()->count());
        Notification::assertSentTo($newAdmin, InvestorInvitation::class);

        // Invited, not yet an admin: the admin area stays closed until they accept.
        $this->assertFalse($newAdmin->isAdmin());

        $this->get(route('admin.users.show', $newAdmin))
            ->assertInertia(fn (Assert $page) => $page
                ->where('investor.role', 'admin')
                ->where('can.invite', true)
                ->where('can.recordPayments', false));
    }

    public function test_the_account_type_is_required_and_an_investor_still_needs_the_first_payment(): void
    {
        $admin = User::factory()->admin()->create();
        $this->actingAs($admin);

        $this->post(route('admin.users.store'), $this->newInvestor(['role' => 'owner']))
            ->assertSessionHasErrors('role');

        $this->post(route('admin.users.store'), $this->newInvestor(['amount_eur' => '', 'paid_on' => '']))
            ->assertSessionHasErrors(['amount_eur', 'paid_on']);

        $this->assertDatabaseMissing('users', ['email' => 'marija@primer.mk']);
    }

    public function test_an_invited_admin_accepts_and_lands_in_the_admin_area(): void
    {
        Notification::fake();
        $this->actingAs(User::factory()->admin()->create())->post(route('admin.users.store'), [
            'role' => 'admin',
            'name' => 'Petra Ilievska',
            'email' => 'petra@rem.mk',
            'locale' => 'mk',
        ]);
        $this->post(route('logout'));

        $newAdmin = User::where('email', 'petra@rem.mk')->firstOrFail();
        $url = $this->invitationUrlFor($newAdmin);

        $this->get($url)->assertInertia(fn (Assert $page) => $page->where('valid', true)->where('forAdmin', true));

        $this->post(route('invitation.accept'), [
            'token' => basename((string) parse_url($url, PHP_URL_PATH)),
            'email' => 'petra@rem.mk',
            'password' => 'a-new-Password-1',
            'password_confirmation' => 'a-new-Password-1',
            'privacy' => '1',
        ])->assertRedirect(route('admin.index'))
            ->assertSessionHas('inertia.flash_data.entrance', true);

        $this->assertTrue($newAdmin->refresh()->isAdmin());
        $this->get(route('dashboard'))->assertRedirect(route('admin.index'));
    }

    public function test_the_investor_accepts_the_invitation_and_lands_on_the_dashboard(): void
    {
        Notification::fake();
        $admin = User::factory()->admin()->create();
        $this->actingAs($admin)->post(route('admin.users.store'), $this->newInvestor());
        $this->post(route('logout'));

        $investor = User::where('email', 'marija@primer.mk')->firstOrFail();
        $url = $this->invitationUrlFor($investor);

        $this->get($url)
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('auth/accept-invitation')
                ->where('valid', true)
                ->where('email', 'marija@primer.mk')
                ->where('name', 'Marija Petrovska')
                ->where('forAdmin', false));

        $token = basename((string) parse_url($url, PHP_URL_PATH));

        $this->post(route('invitation.accept'), [
            'token' => $token,
            'email' => 'marija@primer.mk',
            'password' => 'a-new-Password-1',
            'password_confirmation' => 'a-new-Password-1',
            'privacy' => '1',
        ])->assertRedirect(route('dashboard'))
            ->assertSessionHas('inertia.flash_data.entrance', true);

        $this->assertAuthenticatedAs($investor);
        $investor->refresh();
        $this->assertSame(AccountStatus::Approved, $investor->account_status);
        $this->assertNotNull($investor->email_verified_at);
        $this->assertNotNull($investor->privacy_accepted_at);
        // The paid money is unallocated: the reminder clock starts.
        $this->assertNotNull($investor->unallocated_since);
        $this->assertDatabaseMissing('invitation_tokens', ['email' => 'marija@primer.mk']);

        $this->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('balance.unallocatedEur', 150000));

        // The link works once.
        $this->post(route('logout'));
        $this->get($url)->assertInertia(fn (Assert $page) => $page->where('valid', false)->where('email', null));
    }

    public function test_the_password_and_privacy_consent_are_required(): void
    {
        $investor = User::factory()->invited()->create();
        $token = SendInvitation::broker()->createToken($investor);

        $this->post(route('invitation.accept'), [
            'token' => $token,
            'email' => $investor->email,
            'password' => 'a-new-Password-1',
            'password_confirmation' => 'something else',
        ])->assertSessionHasErrors(['password', 'privacy']);

        $this->assertSame(AccountStatus::Pending, $investor->refresh()->account_status);
        $this->assertGuest();
    }

    public function test_an_expired_or_wrong_link_does_not_work_and_reveals_nothing(): void
    {
        $investor = User::factory()->invited()->create(['email' => 'invited@example.test']);
        $token = SendInvitation::broker()->createToken($investor);

        $this->get(route('invitation.show', ['token' => 'not-the-token', 'email' => 'invited@example.test']))
            ->assertInertia(fn (Assert $page) => $page->where('valid', false)->where('email', null)->where('name', null));
        $this->get(route('invitation.show', ['token' => $token, 'email' => 'someone@example.test']))
            ->assertInertia(fn (Assert $page) => $page->where('valid', false));

        $this->travel(8)->days();

        $this->get(route('invitation.show', ['token' => $token, 'email' => 'invited@example.test']))
            ->assertInertia(fn (Assert $page) => $page->where('valid', false));

        $this->post(route('invitation.accept'), [
            'token' => $token,
            'email' => 'invited@example.test',
            'password' => 'a-new-Password-1',
            'password_confirmation' => 'a-new-Password-1',
            'privacy' => '1',
        ])->assertSessionHasErrors('email');

        $this->assertSame(AccountStatus::Pending, $investor->refresh()->account_status);
        $this->assertGuest();
    }

    public function test_a_new_invitation_replaces_the_old_link(): void
    {
        Notification::fake();
        $admin = User::factory()->admin()->create();
        $investor = User::factory()->invited()->create();
        $old = SendInvitation::broker()->createToken($investor);

        $this->actingAs($admin)
            ->post(route('admin.users.invitation', $investor))
            ->assertRedirect(route('admin.users.show', $investor))
            ->assertSessionHas('inertia.flash_data.invitation');

        $this->assertNull(AcceptInvitation::findInvitee($investor->email, $old));
        $new = basename((string) parse_url($this->invitationUrlFor($investor), PHP_URL_PATH));
        $this->assertTrue($investor->is(AcceptInvitation::findInvitee($investor->email, $new)));

        // Active investors need no invitation.
        $this->post(route('admin.users.invitation', User::factory()->create()))->assertForbidden();
    }

    public function test_when_the_email_cannot_be_sent_the_admin_still_gets_the_link(): void
    {
        config(['mail.default' => 'broken', 'mail.mailers.broken' => ['transport' => 'unsupported']]);
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->post(route('admin.users.store'), $this->newInvestor())
            ->assertRedirect()
            ->assertSessionHas('inertia.flash_data.invitation.emailSent', false)
            ->assertSessionHas('inertia.flash_data.toast.type', 'warning');

        $this->assertDatabaseHas('users', ['email' => 'marija@primer.mk', 'account_status' => 'pending']);
        $this->assertDatabaseHas('invitation_tokens', ['email' => 'marija@primer.mk']);
    }

    public function test_signed_in_users_cannot_open_invitation_links(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('invitation.show', ['token' => 'abc', 'email' => 'x@example.test']))
            ->assertRedirect();
    }
}
