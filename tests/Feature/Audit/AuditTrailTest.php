<?php

namespace Tests\Feature\Audit;

use App\Actions\SubmitInvestmentPlan;
use App\Enums\AccountStatus;
use App\Enums\AuditAction;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\InvestmentPlan;
use App\Models\PlanAllocation;
use App\Models\Project;
use App\Models\User;
use App\Support\Audit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuditTrailTest extends TestCase
{
    use RefreshDatabase;

    public function test_an_admin_editing_a_project_is_logged_with_old_and_new_values(): void
    {
        $admin = User::factory()->admin()->create();
        $project = Project::factory()->create(['progress_pct' => 72]);

        $this->actingAs($admin);
        $project->update(['progress_pct' => 85]);

        $log = AuditLog::where('auditable_type', 'project')
            ->where('auditable_id', $project->id)
            ->where('action', AuditAction::Updated)
            ->sole();

        $this->assertSame($admin->id, $log->actor_id);
        $this->assertEquals(['progress_pct' => 72], $log->old_values);
        $this->assertEquals(['progress_pct' => 85], $log->new_values);
    }

    public function test_creating_and_deleting_content_is_logged(): void
    {
        $this->actingAs(User::factory()->admin()->create());

        $category = Category::factory()->create();
        $category->delete();

        $actions = AuditLog::where('auditable_type', 'category')->pluck('action')->all();

        $this->assertEquals([AuditAction::Created, AuditAction::Deleted], $actions);
    }

    public function test_approving_an_account_records_which_admin_did_it(): void
    {
        $admin = User::factory()->admin()->create();
        $applicant = User::factory()->pending()->create();

        $this->actingAs($admin);
        $applicant->update(['name' => 'Renamed']); // not a tracked field: no entry
        $applicant->changeAccountStatus(AccountStatus::Approved, $admin);

        $log = AuditLog::where('auditable_type', 'user')->where('auditable_id', $applicant->id)->sole();

        $this->assertSame($admin->id, $log->actor_id);
        $this->assertSame('pending', $log->old_values['account_status'] ?? null);
        $this->assertSame('approved', $log->new_values['account_status'] ?? null);
        $this->assertArrayNotHasKey('name', $log->new_values ?? []);
    }

    public function test_sign_ups_and_draft_edits_are_not_logged_but_plan_submission_is(): void
    {
        $investor = User::factory()->create();
        $plan = InvestmentPlan::factory()->for($investor, 'investor')->create(['total_capital_eur' => 100000]);
        PlanAllocation::factory()->for($plan, 'plan')->create(['percent' => 100]);

        $this->actingAs($investor);
        $plan->update(['total_capital_eur' => 120000]);

        // (The category created for the allocation is content, so it is logged.)
        $this->assertSame(0, AuditLog::whereIn('auditable_type', ['user', 'investment_plan'])->count());

        app(SubmitInvestmentPlan::class)->handle($investor, $plan);

        $log = AuditLog::where('auditable_type', 'investment_plan')->sole();
        $this->assertSame($investor->id, $log->actor_id);
        $this->assertSame('submitted', $log->new_values['status'] ?? null);
    }

    public function test_bulk_jobs_can_switch_auditing_off(): void
    {
        Audit::withoutAuditing(fn () => Category::factory()->count(3)->create());

        $this->assertSame(0, AuditLog::count());
        $this->assertTrue(Audit::isEnabled());
    }
}
