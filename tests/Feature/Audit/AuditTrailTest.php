<?php

namespace Tests\Feature\Audit;

use App\Actions\Allocations\ConfirmAllocation;
use App\Actions\Allocations\SubmitAllocations;
use App\Enums\AccountStatus;
use App\Enums\AuditAction;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\Payment;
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

    public function test_deactivating_an_account_records_which_admin_did_it(): void
    {
        $admin = User::factory()->admin()->create();
        $investor = User::factory()->create();

        $this->actingAs($admin);
        $investor->update(['name' => 'Renamed']); // not a tracked field: no entry
        $investor->changeAccountStatus(AccountStatus::Deactivated, $admin);

        $log = AuditLog::where('auditable_type', 'user')
            ->where('auditable_id', $investor->id)
            ->where('action', AuditAction::Updated)
            ->sole();

        $this->assertSame($admin->id, $log->actor_id);
        $this->assertSame('approved', $log->old_values['account_status'] ?? null);
        $this->assertSame('deactivated', $log->new_values['account_status'] ?? null);
        $this->assertArrayNotHasKey('name', $log->new_values ?? []);
    }

    public function test_allocations_are_logged_with_who_sent_and_who_confirmed_them(): void
    {
        $admin = User::factory()->admin()->create();
        $investor = User::factory()->create();
        Payment::factory()->for($investor, 'investor')->create(['amount_eur' => 50000]);
        $project = Project::factory()->create();

        $this->actingAs($investor);
        $allocation = app(SubmitAllocations::class)->handle($investor, [$project->id => 2000000])->sole();

        $created = AuditLog::where('auditable_type', 'allocation')->where('action', AuditAction::Created)->sole();
        $this->assertSame($investor->id, $created->actor_id);
        $this->assertSame('pending', $created->new_values['status'] ?? null);

        $this->actingAs($admin);
        app(ConfirmAllocation::class)->handle($admin, $allocation);

        $confirmed = AuditLog::where('auditable_type', 'allocation')->where('action', AuditAction::Updated)->sole();
        $this->assertSame($admin->id, $confirmed->actor_id);
        $this->assertSame('confirmed', $confirmed->new_values['status'] ?? null);
    }

    public function test_bulk_jobs_can_switch_auditing_off(): void
    {
        Audit::withoutAuditing(fn () => Category::factory()->count(3)->create());

        $this->assertSame(0, AuditLog::count());
        $this->assertTrue(Audit::isEnabled());
    }
}
