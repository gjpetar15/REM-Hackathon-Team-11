<?php

namespace Tests\Feature;

use App\Enums\AccountStatus;
use App\Enums\AuditAction;
use App\Enums\PlanStatus;
use App\Enums\Role;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\InvestmentPlan;
use App\Models\PlanAllocation;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminWorkflowsTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_review_access_requests_and_approve_a_rejected_user_later(): void
    {
        $admin = User::factory()->admin()->create();
        $applicant = User::factory()->pending()->create([
            'name' => 'New applicant',
            'phone' => '+38970123456',
            'email_verified_at' => now(),
        ]);

        $this->actingAs($admin)
            ->get(route('admin.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/access-requests/index')
                ->where('pendingCount', 1)
                ->where('requests.data.0.name', 'New applicant')
                ->where('requests.data.0.phone', '+38970123456')
                ->has('requests.data.0.emailVerifiedAt'));

        $this->post(route('admin.access-requests.reject', $applicant), ['reason' => 'Please provide a current investor profile.'])
            ->assertRedirect(route('admin.access-requests.index'));

        $applicant->refresh();
        $this->assertSame(AccountStatus::Rejected, $applicant->account_status);
        $this->assertSame('Please provide a current investor profile.', $applicant->status_note);
        $this->assertNotNull($applicant->status_changed_at);
        $this->assertSame($admin->id, $applicant->status_changed_by);

        $this->actingAs($applicant)
            ->get(route('account.declined'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('auth/account-declined')
                ->where('reason', 'Please provide a current investor profile.'));

        $this->actingAs($admin)
            ->patch(route('admin.users.status', $applicant), ['status' => 'approved'])
            ->assertRedirect();

        $applicant->refresh();
        $this->assertSame(AccountStatus::Approved, $applicant->account_status);
        $this->assertNull($applicant->status_note);
        $this->assertSame($admin->id, $applicant->status_changed_by);

        $this->post(route('login.store'), [
            'email' => $applicant->email,
            'password' => 'password',
        ])->assertRedirect(route('dashboard'));
    }

    public function test_admin_can_search_users_change_roles_and_deactivate_accounts_with_audit_entries(): void
    {
        $admin = User::factory()->admin()->create();
        $investor = User::factory()->create([
            'name' => 'Searchable investor',
            'email' => 'searchable@example.test',
        ]);

        $this->actingAs($admin)
            ->get(route('admin.users.index', ['search' => 'searchable', 'status' => 'approved']))
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/users/index')
                ->where('users.data.0.email', 'searchable@example.test')
                ->where('filters.search', 'searchable')
                ->where('filters.status', 'approved'));

        $this->patch(route('admin.users.role', $investor), ['role' => 'admin'])
            ->assertRedirect();

        $investor->refresh();
        $this->assertSame(Role::Admin, $investor->role);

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

        $this->assertCount(2, $logs);
        $this->assertSame('investor', $logs[0]->old_values['role']);
        $this->assertSame('admin', $logs[0]->new_values['role']);
        $this->assertSame('approved', $logs[1]->old_values['account_status']);
        $this->assertSame('deactivated', $logs[1]->new_values['account_status']);
    }

    public function test_admin_can_review_a_submitted_plan_and_the_investor_sees_the_reviewed_status(): void
    {
        $admin = User::factory()->admin()->create();
        $investor = User::factory()->create();
        $category = Category::factory()->create(['historical_return_pct' => 20]);
        $plan = InvestmentPlan::factory()->submitted()->for($investor, 'investor')->create([
            'total_capital_eur' => 200000,
        ]);
        PlanAllocation::factory()->for($plan, 'plan')->create([
            'category_id' => $category->id,
            'percent' => 100,
        ]);

        $this->actingAs($admin)
            ->get(route('admin.plans.index', ['status' => 'submitted']))
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/plans/index')
                ->where('plans.data.0.id', $plan->id));

        $this->get(route('admin.plans.show', $plan))
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/plans/show')
                ->where('plan.capitalEur', 200000)
                ->where('plan.weightedReturnPct', 20)
                ->where('plan.allocations.0.amountEur', 200000)
                ->where('canReview', true));

        $this->patch(route('admin.plans.review', $plan), [
            'admin_note' => 'Discuss the liquidity timetable with the investor.',
        ])->assertRedirect(route('admin.plans.show', $plan));

        $plan->refresh();
        $this->assertSame(PlanStatus::Reviewed, $plan->status);
        $this->assertSame($admin->id, $plan->reviewed_by);
        $this->assertNotNull($plan->reviewed_at);
        $this->assertSame('Discuss the liquidity timetable with the investor.', $plan->admin_note);

        $this->actingAs($investor)
            ->get(route('investments.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('investments/index')
                ->where('plan.status', 'reviewed')
                ->missing('plan.adminNote'));

        $this->assertDatabaseHas('audit_logs', [
            'actor_id' => $admin->id,
            'auditable_type' => 'investment_plan',
            'auditable_id' => $plan->id,
            'action' => AuditAction::Updated->value,
        ]);
    }

    public function test_investors_cannot_use_admin_screens_or_mutation_endpoints(): void
    {
        $investor = User::factory()->create();
        $applicant = User::factory()->pending()->create();
        $plan = InvestmentPlan::factory()->submitted()->create();

        $this->actingAs($investor)
            ->get(route('admin.access-requests.index'))
            ->assertForbidden();

        $this->post(route('admin.access-requests.approve', $applicant))
            ->assertForbidden();

        $this->patch(route('admin.users.role', $applicant), ['role' => 'admin'])
            ->assertForbidden();

        $this->patch(route('admin.plans.review', $plan))
            ->assertForbidden();

        $this->get(route('admin.audit-log.index'))
            ->assertForbidden();

        $this->assertSame(0, AuditLog::count());
    }

    public function test_audit_log_screen_shows_admin_actions(): void
    {
        $admin = User::factory()->admin()->create();
        $applicant = User::factory()->pending()->create();

        $this->actingAs($admin)
            ->post(route('admin.access-requests.approve', $applicant))
            ->assertRedirect();

        $this->get(route('admin.audit-log.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/audit-log/index')
                ->where('entries.data.0.actor', $admin->name)
                ->where('entries.data.0.table', 'users')
                ->where('entries.data.0.action', 'updated')
                ->where('entries.data.0.oldValues.account_status', 'pending')
                ->where('entries.data.0.newValues.account_status', 'approved'));
    }
}
