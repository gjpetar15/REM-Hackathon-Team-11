<?php

namespace Tests\Feature\Authorization;

use App\Models\AuditLog;
use App\Models\Category;
use App\Models\InvestmentPlan;
use App\Models\Project;
use App\Models\ProjectUpdate;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PolicyTest extends TestCase
{
    use RefreshDatabase;

    public function test_an_investor_cannot_view_or_change_another_investors_plan(): void
    {
        $alice = User::factory()->create();
        $bobsPlan = InvestmentPlan::factory()->create();

        foreach (['view', 'update', 'submit', 'delete'] as $ability) {
            $this->assertFalse($alice->can($ability, $bobsPlan), "Alice can {$ability} Bob's plan.");
            $this->assertTrue($bobsPlan->investor->can($ability, $bobsPlan), "Bob cannot {$ability} his own plan.");
        }
    }

    public function test_an_owner_whose_account_is_not_approved_cannot_use_their_plan(): void
    {
        $plan = InvestmentPlan::factory()->for(User::factory()->deactivated(), 'investor')->create();

        $this->assertFalse($plan->investor->can('view', $plan));
        $this->assertFalse($plan->investor->can('update', $plan));
    }

    public function test_each_investor_can_create_only_one_plan(): void
    {
        $investor = User::factory()->create();
        $this->assertTrue($investor->can('create', InvestmentPlan::class));

        InvestmentPlan::factory()->for($investor, 'investor')->create();
        $this->assertFalse($investor->fresh()?->can('create', InvestmentPlan::class));

        $this->assertFalse(User::factory()->admin()->create()->can('create', InvestmentPlan::class));
    }

    public function test_admins_read_and_review_plans_but_never_edit_allocations(): void
    {
        $admin = User::factory()->admin()->create();
        $draft = InvestmentPlan::factory()->create();
        $submitted = InvestmentPlan::factory()->submitted()->create();

        $this->assertTrue($admin->can('viewAny', InvestmentPlan::class));
        $this->assertTrue($admin->can('view', $draft));
        $this->assertFalse($admin->can('update', $submitted));
        $this->assertFalse($admin->can('review', $draft));
        $this->assertTrue($admin->can('review', $submitted));
        $this->assertFalse($submitted->investor->can('review', $submitted));
    }

    public function test_only_admins_manage_categories_projects_and_updates(): void
    {
        $investor = User::factory()->create();
        $admin = User::factory()->admin()->create();
        $project = Project::factory()->create();

        foreach ([Category::class, Project::class, ProjectUpdate::class] as $model) {
            $this->assertFalse($investor->can('create', $model), "Investor can create {$model}.");
            $this->assertTrue($admin->can('create', $model), "Admin cannot create {$model}.");
        }

        $this->assertFalse($investor->can('update', $project));
        $this->assertFalse($investor->can('delete', $project));
        $this->assertTrue($admin->can('update', $project));
    }

    public function test_investors_only_see_published_content_and_unapproved_users_see_nothing(): void
    {
        $investor = User::factory()->create();
        $pending = User::factory()->pending()->create();
        $admin = User::factory()->admin()->create();

        $published = Project::factory()->create();
        $unpublished = Project::factory()->unpublished()->create();
        $draftUpdate = ProjectUpdate::factory()->draft()->for($published)->create();
        $liveUpdate = ProjectUpdate::factory()->for($published)->create();

        $this->assertTrue($investor->can('view', $published));
        $this->assertFalse($investor->can('view', $unpublished));
        $this->assertTrue($investor->can('view', $liveUpdate));
        $this->assertFalse($investor->can('view', $draftUpdate));
        $this->assertTrue($admin->can('view', $unpublished));

        $this->assertFalse($pending->can('viewAny', Project::class));
        $this->assertFalse($pending->can('view', $published));
        $this->assertFalse($pending->can('viewAny', Category::class));
    }

    public function test_nobody_can_approve_themselves_or_change_their_own_role(): void
    {
        $admin = User::factory()->admin()->create();
        $investor = User::factory()->create();
        $applicant = User::factory()->pending()->create();

        $this->assertTrue($admin->can('changeStatus', $applicant));
        $this->assertFalse($admin->can('changeStatus', $admin));
        $this->assertFalse($admin->can('changeRole', $admin));
        $this->assertFalse($investor->can('changeStatus', $applicant));
        $this->assertFalse($applicant->can('changeStatus', $applicant));
    }

    public function test_only_admins_read_the_audit_log(): void
    {
        $this->assertTrue(User::factory()->admin()->create()->can('viewAny', AuditLog::class));
        $this->assertFalse(User::factory()->create()->can('viewAny', AuditLog::class));
    }
}
