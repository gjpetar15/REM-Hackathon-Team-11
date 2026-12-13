<?php

namespace Tests\Feature\Investments;

use App\Enums\AllocationStatus;
use App\Models\Allocation;
use App\Models\Category;
use App\Models\Payment;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Task 18, investor side: allocate the money REM recorded to projects
 * (category → projects → amounts), never more than is unallocated; pending
 * allocations can be changed or withdrawn, decided ones are locked.
 */
class AllocationsTest extends TestCase
{
    use RefreshDatabase;

    private function investorWith(int $paid): User
    {
        $investor = User::factory()->create();
        Payment::factory()->for($investor, 'investor')->create(['amount_eur' => $paid, 'note' => 'Secret payment note XYZ']);

        return $investor;
    }

    public function test_my_investments_shows_my_balance_allocations_and_payments_only(): void
    {
        $investor = $this->investorWith(100000);
        $project = Project::factory()->create(['name' => 'Urban Living Development']);
        Allocation::factory()->for($investor, 'investor')->for($project)->confirmed()->create(['amount_eur' => 40000]);
        Allocation::factory()->for($investor, 'investor')->for($project)->create(['amount_eur' => 10000]);
        Allocation::factory()->for($investor, 'investor')->for($project)->withdrawn()->create(['amount_eur' => 5000]);

        $other = $this->investorWith(987654);
        Allocation::factory()->for($other, 'investor')->create(['amount_eur' => 876543]);

        $response = $this->actingAs($investor)->get(route('investments.index'));

        $response->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('investments/index')
            ->where('balance', ['paidEur' => 100000, 'confirmedEur' => 40000, 'pendingEur' => 10000, 'unallocatedEur' => 50000])
            // Withdrawn allocations are history, not shown.
            ->has('allocations', 2)
            ->where('allocations.0.projectName', 'Urban Living Development')
            ->has('payments', 1)
            ->missing('payments.0.note'));

        $html = $response->getContent();
        $this->assertStringNotContainsString('Secret payment note XYZ', $html);
        $this->assertStringNotContainsString('987654', $html);
        $this->assertStringNotContainsString('876543', $html);
    }

    public function test_the_allocation_screen_offers_only_active_published_projects_grouped_by_category(): void
    {
        $investor = $this->investorWith(50000);
        $construction = Category::factory()->create(['name_mk' => 'Градење', 'name_en' => 'Construction', 'sort_order' => 2]);
        $renovation = Category::factory()->create(['name_mk' => 'Реновирање', 'name_en' => 'Renovation', 'sort_order' => 1]);
        $empty = Category::factory()->create(['name_en' => 'Empty']);
        Project::factory()->for($construction)->create(['name' => 'Urban Living Development', 'slug' => 'urban-living-development']);
        Project::factory()->for($renovation)->create(['name' => 'Diamond Residence 18']);
        Project::factory()->for($renovation)->completed()->create(['name' => 'Finished']);
        Project::factory()->for($renovation)->unpublished()->create(['name' => 'Hidden']);
        Project::factory()->for($empty)->completed()->create();

        $this->actingAs($investor)
            ->get(route('investments.allocate', ['project' => 'urban-living-development']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('investments/allocate')
                ->where('unallocatedEur', 50000)
                ->has('categories', 2)
                ->where('categories.0.name', 'Реновирање')
                ->has('categories.0.projects', 1)
                ->where('categories.0.projects.0.name', 'Diamond Residence 18')
                ->where('categories.1.projects.0.name', 'Urban Living Development')
                ->where('preselectedProject', 'urban-living-development'));
    }

    public function test_an_investor_sends_allocations_to_several_projects(): void
    {
        $investor = $this->investorWith(100000);
        $investor->forceFill(['unallocated_since' => now()->subDays(5)])->save();
        [$first, $second] = Project::factory()->count(2)->create();

        $this->actingAs($investor)
            ->post(route('investments.allocations.store'), ['allocations' => [
                ['project_id' => $first->id, 'amount_eur' => 30000],
                ['project_id' => $second->id, 'amount_eur' => '20000.50'],
            ]])
            ->assertRedirect(route('investments.index'));

        $this->assertSame(2, $investor->allocations()->where('status', AllocationStatus::Pending)->count());
        $this->assertDatabaseHas('allocations', ['investor_id' => $investor->id, 'project_id' => $second->id, 'amount_eur' => '20000.50']);
        // Money is still unallocated, so the reminder episode keeps its timing.
        $this->assertNotNull($investor->refresh()->unallocated_since);

        // Adding to a project that already has a pending allocation tops it up.
        $this->post(route('investments.allocations.store'), ['allocations' => [
            ['project_id' => $first->id, 'amount_eur' => 49999.50],
        ]])->assertRedirect(route('investments.index'));

        $this->assertDatabaseHas('allocations', ['investor_id' => $investor->id, 'project_id' => $first->id, 'amount_eur' => '79999.50']);
        $this->assertSame(2, $investor->allocations()->count());
        // Everything is allocated: the episode ends.
        $this->assertNull($investor->refresh()->unallocated_since);
    }

    public function test_an_investor_cannot_allocate_more_than_is_unallocated(): void
    {
        $investor = $this->investorWith(50000);
        $project = Project::factory()->create();
        Allocation::factory()->for($investor, 'investor')->confirmed()->create(['amount_eur' => 30000]);

        $this->actingAs($investor)
            ->post(route('investments.allocations.store'), ['allocations' => [
                ['project_id' => $project->id, 'amount_eur' => 20000.01],
            ]])
            ->assertSessionHasErrors('allocations');

        $this->assertSame(0, $project->allocations()->count());
    }

    public function test_closed_projects_and_bad_input_are_refused(): void
    {
        $investor = $this->investorWith(50000);
        $completed = Project::factory()->completed()->create();
        $hidden = Project::factory()->unpublished()->create();
        $open = Project::factory()->create();

        $this->actingAs($investor);

        foreach ([$completed, $hidden] as $closed) {
            $this->post(route('investments.allocations.store'), ['allocations' => [
                ['project_id' => $open->id, 'amount_eur' => 1000],
                ['project_id' => $closed->id, 'amount_eur' => 1000],
            ]])->assertSessionHasErrors('allocations');
        }

        $this->post(route('investments.allocations.store'), ['allocations' => [
            ['project_id' => $open->id, 'amount_eur' => 0.5],
        ]])->assertSessionHasErrors('allocations.0.amount_eur');

        $this->post(route('investments.allocations.store'), ['allocations' => [
            ['project_id' => $open->id, 'amount_eur' => 100],
            ['project_id' => $open->id, 'amount_eur' => 100],
        ]])->assertSessionHasErrors('allocations.0.project_id');

        $this->post(route('investments.allocations.store'), ['allocations' => []])->assertSessionHasErrors('allocations');

        $this->assertSame(0, Allocation::count());
    }

    public function test_a_pending_allocation_can_be_changed_within_the_free_money(): void
    {
        $investor = $this->investorWith(50000);
        $allocation = Allocation::factory()->for($investor, 'investor')->create(['amount_eur' => 20000]);

        $this->actingAs($investor)
            ->patch(route('investments.allocations.update', $allocation), ['amount_eur' => 50000])
            ->assertRedirect(route('investments.index'));
        $this->assertSame('50000.00', $allocation->refresh()->amount_eur);

        $this->patch(route('investments.allocations.update', $allocation), ['amount_eur' => 50000.01])
            ->assertSessionHasErrors('amount_eur');
        $this->assertSame('50000.00', $allocation->refresh()->amount_eur);

        // Lowering it frees money, which starts a new reminder episode.
        $this->patch(route('investments.allocations.update', $allocation), ['amount_eur' => 10000])
            ->assertRedirect();
        $this->assertNotNull($investor->refresh()->unallocated_since);
        $this->assertSame(0, $investor->reminders_sent);
    }

    public function test_a_pending_allocation_can_be_withdrawn(): void
    {
        $investor = $this->investorWith(50000);
        $allocation = Allocation::factory()->for($investor, 'investor')->create(['amount_eur' => 50000]);

        $this->actingAs($investor)
            ->post(route('investments.allocations.withdraw', $allocation))
            ->assertRedirect(route('investments.index'));

        $allocation->refresh();
        $this->assertSame(AllocationStatus::Withdrawn, $allocation->status);
        $this->assertSame($investor->id, $allocation->decided_by);
        $this->assertNotNull($investor->refresh()->unallocated_since);

        $this->get(route('investments.index'))
            ->assertInertia(fn (Assert $page) => $page->where('balance.unallocatedEur', 50000)->has('allocations', 0));
    }

    public function test_decided_and_other_investors_allocations_cannot_be_touched(): void
    {
        $investor = $this->investorWith(100000);
        $confirmed = Allocation::factory()->for($investor, 'investor')->confirmed()->create();
        $declined = Allocation::factory()->for($investor, 'investor')->declined()->create();
        $someoneElses = Allocation::factory()->create();

        $this->actingAs($investor);

        foreach ([$confirmed, $declined, $someoneElses] as $allocation) {
            $this->patch(route('investments.allocations.update', $allocation), ['amount_eur' => 1000])->assertForbidden();
            $this->post(route('investments.allocations.withdraw', $allocation))->assertForbidden();
        }

        $this->assertSame(AllocationStatus::Confirmed, $confirmed->refresh()->status);
        $this->assertSame(AllocationStatus::Pending, $someoneElses->refresh()->status);
    }

    public function test_admins_cannot_allocate_and_unapproved_accounts_cannot_reach_the_allocation_screen(): void
    {
        $project = Project::factory()->create();
        $admin = User::factory()->admin()->create();
        Payment::factory()->for($admin, 'investor')->create();

        // Admins do not invest: the investor portal sends them to the admin area.
        $this->actingAs($admin)
            ->post(route('investments.allocations.store'), ['allocations' => [['project_id' => $project->id, 'amount_eur' => 100]]])
            ->assertRedirect(route('admin.index'));
        $this->assertSame(0, $admin->allocations()->count());

        $this->post(route('logout'));
        $this->get(route('investments.allocate'))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->deactivated()->create())
            ->get(route('investments.allocate'))
            ->assertRedirect(route('login'));
    }
}
