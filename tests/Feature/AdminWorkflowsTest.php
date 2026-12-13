<?php

namespace Tests\Feature;

use App\Enums\AccountStatus;
use App\Enums\AllocationStatus;
use App\Enums\Role;
use App\Models\Allocation;
use App\Models\AuditLog;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminWorkflowsTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_deactivate_and_reactivate_an_investor_but_not_activate_an_invitation(): void
    {
        $admin = User::factory()->admin()->create();
        $investor = User::factory()->create();
        $invited = User::factory()->invited()->create();

        $this->actingAs($admin)
            ->patch(route('admin.users.status', $investor), ['status' => 'deactivated'])
            ->assertRedirect();
        $this->assertSame(AccountStatus::Deactivated, $investor->refresh()->account_status);

        $this->patch(route('admin.users.status', $investor), ['status' => 'approved'])
            ->assertRedirect();
        $this->assertSame(AccountStatus::Approved, $investor->refresh()->account_status);
        $this->assertSame($admin->id, $investor->status_changed_by);

        // Skipping the invitation would leave the investor without a password of their own.
        $this->patch(route('admin.users.status', $invited), ['status' => 'approved'])
            ->assertSessionHasErrors('status');
        $this->assertSame(AccountStatus::Pending, $invited->refresh()->account_status);

        // "Rejected" belonged to the old sign-up flow.
        $this->patch(route('admin.users.status', $investor), ['status' => 'rejected'])
            ->assertSessionHasErrors('status');
    }

    public function test_admin_can_search_users_and_deactivate_accounts_with_audit_entries(): void
    {
        $admin = User::factory()->admin()->create();
        $investor = User::factory()->create([
            'name' => 'Searchable investor',
            'email' => 'searchable@example.test',
        ]);
        Payment::factory()->for($investor, 'investor')->create(['amount_eur' => 75000]);

        $this->actingAs($admin)
            ->get(route('admin.users.index', ['search' => 'searchable', 'status' => 'approved']))
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/users/index')
                ->where('users.data.0.email', 'searchable@example.test')
                ->where('users.data.0.balance.paidEur', 75000)
                ->where('users.data.0.balance.unallocatedEur', 75000)
                ->where('filters.search', 'searchable')
                ->where('filters.status', 'approved'));

        $this->patch(route('admin.users.status', $investor), ['status' => 'deactivated'])
            ->assertRedirect();

        $investor->refresh();
        $this->assertSame(AccountStatus::Deactivated, $investor->account_status);

        $logs = AuditLog::query()
            ->where('auditable_type', 'user')
            ->where('auditable_id', $investor->id)
            ->where('actor_id', $admin->id)
            ->orderBy('id')
            ->get();

        $this->assertCount(1, $logs);
        $this->assertSame('approved', $logs[0]->old_values['account_status']);
        $this->assertSame('deactivated', $logs[0]->new_values['account_status']);
    }

    public function test_existing_accounts_never_change_role(): void
    {
        $admin = User::factory()->admin()->create();
        $investor = User::factory()->create();

        // There is no role switch any more: roles are chosen when the account is created.
        $this->assertFalse(Route::has('admin.users.role'));
        $this->actingAs($admin)
            ->patch('/admin/users/'.$investor->id.'/role', ['role' => 'admin'])
            ->assertNotFound();

        $this->assertSame(Role::Investor, $investor->refresh()->role);
    }

    public function test_admin_confirms_an_allocation_from_the_queue_and_the_investor_sees_it_locked(): void
    {
        Notification::fake();
        $admin = User::factory()->admin()->create();
        $investor = User::factory()->create(['name' => 'Queue Investor']);
        Payment::factory()->for($investor, 'investor')->create(['amount_eur' => 100000]);
        $allocation = Allocation::factory()->for($investor, 'investor')->create(['amount_eur' => 40000]);

        $this->actingAs($admin)
            ->get(route('admin.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/allocations/index')
                ->where('filters.status', 'pending')
                ->where('counts.pending', 1)
                ->where('allocations.data.0.id', $allocation->id)
                ->where('allocations.data.0.investor.name', 'Queue Investor')
                ->where('allocations.data.0.amountEur', 40000));

        $this->patch(route('admin.allocations.confirm', $allocation))->assertRedirect();

        $allocation->refresh();
        $this->assertSame(AllocationStatus::Confirmed, $allocation->status);
        $this->assertSame($admin->id, $allocation->decided_by);

        $this->actingAs($investor)
            ->get(route('investments.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('investments/index')
                ->where('allocations.0.status', 'confirmed')
                ->where('balance.confirmedEur', 40000)
                ->where('balance.unallocatedEur', 60000));

        // Locked: the investor can no longer change or withdraw it.
        $this->patch(route('investments.allocations.update', $allocation), ['amount_eur' => 1000])->assertForbidden();
        $this->post(route('investments.allocations.withdraw', $allocation))->assertForbidden();
    }

    public function test_investors_cannot_use_admin_screens_or_mutation_endpoints(): void
    {
        $investor = User::factory()->create();
        $other = User::factory()->create();
        $invited = User::factory()->invited()->create();
        $allocation = Allocation::factory()->create();
        $payment = Payment::factory()->for($other, 'investor')->create();

        $this->actingAs($investor);

        $this->get(route('admin.allocations.index'))->assertForbidden();
        $this->get(route('admin.users.index'))->assertForbidden();
        $this->get(route('admin.users.show', $other))->assertForbidden();
        $this->get(route('admin.users.create'))->assertForbidden();
        $this->post(route('admin.users.store'), [])->assertForbidden();
        $this->post(route('admin.users.invitation', $invited))->assertForbidden();
        $this->patch(route('admin.allocations.confirm', $allocation))->assertForbidden();
        $this->patch(route('admin.allocations.decline', $allocation), ['reason' => 'No'])->assertForbidden();
        $this->post(route('admin.allocations.confirm-all', $other))->assertForbidden();
        $this->post(route('admin.payments.store', $investor), ['amount_eur' => 1000000, 'paid_on' => now()->toDateString()])->assertForbidden();
        $this->put(route('admin.payments.update', $payment), ['amount_eur' => 1, 'paid_on' => now()->toDateString()])->assertForbidden();
        $this->delete(route('admin.payments.destroy', $payment))->assertForbidden();
        $this->get(route('admin.audit-log.index'))->assertForbidden();

        $this->assertSame(AllocationStatus::Pending, $allocation->refresh()->status);
        $this->assertSame(0, $investor->payments()->count());
        $this->assertSame(0, AuditLog::where('actor_id', $investor->id)->count());
    }

    public function test_audit_log_screen_shows_admin_actions_in_plain_words(): void
    {
        $admin = User::factory()->admin()->create(['locale' => 'en']);
        $investor = User::factory()->create(['name' => 'Ana Dimitrova']);

        $this->actingAs($admin)
            ->patch(route('admin.users.status', $investor), ['status' => 'deactivated'])
            ->assertRedirect();

        // No raw attribute names or JSON: labels, names and translated values.
        $this->get(route('admin.audit-log.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/audit-log/index')
                ->where('entries.data.0.actor', $admin->name)
                ->where('entries.data.0.action', 'Updated')
                ->where('entries.data.0.actionKind', 'updated')
                ->where('entries.data.0.subject', 'Investor')
                ->where('entries.data.0.subjectName', 'Ana Dimitrova')
                ->has('entries.data.0.changes', 1)
                ->where('entries.data.0.changes.0.field', 'Account status')
                ->where('entries.data.0.changes.0.from', ['kind' => 'text', 'value' => 'Active'])
                ->where('entries.data.0.changes.0.to', ['kind' => 'text', 'value' => 'Deactivated'])
                ->missing('entries.data.0.oldValues'));
    }

    public function test_audit_log_names_the_people_and_projects_behind_ids(): void
    {
        $admin = User::factory()->admin()->create(['locale' => 'en']);
        $investor = User::factory()->create(['name' => 'Marko Petrov']);
        $this->actingAs($admin);

        $this->post(route('admin.payments.store', $investor), ['amount_eur' => 25000, 'paid_on' => '2026-12-01'])->assertRedirect();

        $this->get(route('admin.audit-log.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('entries.data.0.subject', 'Payment')
                ->where('entries.data.0.subjectName', 'Marko Petrov')
                ->where('entries.data.0.action', 'Created')
                ->where('entries.data.0.changes', fn ($changes) => collect($changes)->contains(fn (array $change): bool => $change['field'] === 'Investor' && $change['to'] === ['kind' => 'text', 'value' => 'Marko Petrov'])
                    && collect($changes)->contains(fn (array $change): bool => $change['field'] === 'Amount' && $change['to'] == ['kind' => 'money', 'value' => 25000])
                    && collect($changes)->contains(fn (array $change): bool => $change['field'] === 'Paid on' && $change['to'] === ['kind' => 'date', 'value' => '2026-12-01'])));
    }
}
