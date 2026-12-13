<?php

namespace Tests\Feature\Authorization;

use App\Models\Allocation;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\Payment;
use App\Models\Project;
use App\Models\ProjectUpdate;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PolicyTest extends TestCase
{
    use RefreshDatabase;

    public function test_an_investor_cannot_view_or_change_another_investors_allocation(): void
    {
        $alice = User::factory()->create();
        $bobs = Allocation::factory()->create();

        foreach (['view', 'update', 'withdraw'] as $ability) {
            $this->assertFalse($alice->can($ability, $bobs), "Alice can {$ability} Bob's allocation.");
            $this->assertTrue($bobs->investor->can($ability, $bobs), "Bob cannot {$ability} his own allocation.");
        }
    }

    public function test_confirmed_allocations_are_locked_for_the_investor(): void
    {
        $confirmed = Allocation::factory()->confirmed()->create();
        $declined = Allocation::factory()->declined()->create();

        $this->assertTrue($confirmed->investor->can('view', $confirmed));
        foreach ([$confirmed, $declined] as $decided) {
            $this->assertFalse($decided->investor->can('update', $decided));
            $this->assertFalse($decided->investor->can('withdraw', $decided));
        }
    }

    public function test_an_owner_whose_account_is_not_approved_cannot_use_their_allocations(): void
    {
        $allocation = Allocation::factory()->for(User::factory()->deactivated(), 'investor')->create();

        $this->assertFalse($allocation->investor->can('view', $allocation));
        $this->assertFalse($allocation->investor->can('update', $allocation));
        $this->assertFalse($allocation->investor->can('create', Allocation::class));
    }

    public function test_admins_confirm_or_decline_pending_allocations_but_never_change_them(): void
    {
        $admin = User::factory()->admin()->create();
        $pending = Allocation::factory()->create();
        $confirmed = Allocation::factory()->confirmed()->create();

        $this->assertTrue($admin->can('viewAny', Allocation::class));
        $this->assertTrue($admin->can('confirm', $pending));
        $this->assertTrue($admin->can('decline', $pending));
        $this->assertFalse($admin->can('confirm', $confirmed));
        $this->assertFalse($admin->can('update', $pending));
        $this->assertFalse($admin->can('withdraw', $pending));
        $this->assertFalse($admin->can('create', Allocation::class));
        $this->assertFalse($pending->investor->can('confirm', $pending));
    }

    public function test_only_admins_record_payments_and_create_or_invite_investors(): void
    {
        $admin = User::factory()->admin()->create();
        $investor = User::factory()->create();
        $invited = User::factory()->invited()->create();
        $payment = Payment::factory()->for($investor, 'investor')->create();

        $this->assertTrue($admin->can('create', [Payment::class, $investor]));
        $this->assertTrue($admin->can('update', $payment));
        $this->assertTrue($admin->can('create', User::class));
        $this->assertTrue($admin->can('invite', $invited));
        $this->assertFalse($admin->can('invite', $investor), 'An active investor needs no invitation.');

        $this->assertTrue($investor->can('view', $payment));
        $this->assertFalse($investor->can('update', $payment));
        $this->assertFalse($investor->can('create', [Payment::class, $investor]));
        $this->assertFalse($investor->can('create', User::class));
        $this->assertFalse($investor->can('invite', $invited));
        $this->assertFalse(User::factory()->create()->can('view', $payment));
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

    public function test_nobody_can_change_their_own_status_or_role(): void
    {
        $admin = User::factory()->admin()->create();
        $investor = User::factory()->create();
        $other = User::factory()->create();

        $this->assertTrue($admin->can('changeStatus', $other));
        $this->assertFalse($admin->can('changeStatus', $admin));
        $this->assertFalse($admin->can('changeRole', $admin));
        $this->assertFalse($investor->can('changeStatus', $other));
        $this->assertFalse($investor->can('changeStatus', $investor));
    }

    public function test_only_admins_read_the_audit_log(): void
    {
        $this->assertTrue(User::factory()->admin()->create()->can('viewAny', AuditLog::class));
        $this->assertFalse(User::factory()->create()->can('viewAny', AuditLog::class));
    }
}
