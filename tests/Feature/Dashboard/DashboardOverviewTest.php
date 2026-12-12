<?php

namespace Tests\Feature\Dashboard;

use App\Enums\PlanStatus;
use App\Models\Category;
use App\Models\InvestmentPlan;
use App\Models\PlanAllocation;
use App\Models\Project;
use App\Models\ProjectUpdate;
use App\Models\User;
use Database\Seeders\DemoContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Investor dashboard (brief §03): capital, plan, portfolio KPIs and recent
 * activity, built from the signed-in investor's own plan only.
 */
class DashboardOverviewTest extends TestCase
{
    use RefreshDatabase;

    private function seedDemoContent(): void
    {
        Storage::fake('public');
        config(['filesystems.default' => 'local']);

        $this->seed(DemoContentSeeder::class);
    }

    public function test_the_seeded_submitted_plan_shows_the_figures_from_the_video(): void
    {
        $this->seedDemoContent();

        $investor = User::where('email', 'investor.submitted@rem-invest.test')->firstOrFail();

        $this->actingAs($investor)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('plan.status', 'submitted')
                ->where('plan.totalCapitalEur', 200000)
                // Shown with one decimal: "+27,2%" / "+27.2%" (exact value 27.195).
                ->where('plan.weightedReturnPct', fn (float $value) => round($value, 1) === 27.2)
                ->where('plan.returnFigureType', 'simulated')
                ->has('plan.allocations', 4)
                // Catalogue order: rental & resale 20%, renovation 35%, construction 35%, furnishing 10%.
                ->where('plan.allocations.0.percent', 20)
                ->where('plan.allocations.0.amountEur', 40000)
                ->where('plan.allocations.1.amountEur', 70000)
                ->where('projects.activeCount', 6)
                ->where('projects.completedCount', 7)
                ->where('projects.profitFigureType', 'simulated')
                ->has('recentUpdates', 5)
                ->has('activeProjects', 3)
            );
    }

    public function test_recent_activity_is_the_latest_five_updates_newest_first(): void
    {
        $this->seedDemoContent();

        $investor = User::where('email', 'investor.submitted@rem-invest.test')->firstOrFail();

        $this->actingAs($investor)
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('recentUpdates.0.projectName', fn (string $name) => in_array($name, ['Central Flip 01', 'Diamond Residence 18'], true))
                ->where('recentUpdates.4.projectName', 'Urban Living Development')
            );
    }

    public function test_a_brand_new_investor_sees_the_empty_state_with_project_figures(): void
    {
        $this->seedDemoContent();

        $this->actingAs(User::factory()->create())
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('plan', null)
                ->where('projects.activeCount', 6)
                ->where('projects.completedCount', 7)
                ->has('recentUpdates', 5)
            );
    }

    public function test_a_draft_plan_is_shown_as_a_draft(): void
    {
        $this->seedDemoContent();

        $investor = User::where('email', 'investor.draft@rem-invest.test')->firstOrFail();

        $this->actingAs($investor)
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('plan.status', PlanStatus::Draft->value)
                ->where('plan.totalCapitalEur', 100000)
                ->has('plan.allocations', 2)
            );
    }

    public function test_the_response_contains_only_the_signed_in_investors_plan(): void
    {
        $category = Category::factory()->create();

        $me = User::factory()->create(['name' => 'Ana Owner']);
        $mine = InvestmentPlan::factory()->for($me, 'investor')->submitted()->create(['total_capital_eur' => 123456]);
        PlanAllocation::factory()->for($mine, 'plan')->for($category)->create(['percent' => 100]);

        $other = User::factory()->create(['name' => 'Someone Else', 'email' => 'someone.else@example.test']);
        $theirs = InvestmentPlan::factory()->for($other, 'investor')->submitted()->create(['total_capital_eur' => 987654]);
        PlanAllocation::factory()->for($theirs, 'plan')->for($category)->create(['percent' => 100]);

        $response = $this->actingAs($me)->get(route('dashboard'));

        $response->assertInertia(fn (Assert $page) => $page->where('plan.totalCapitalEur', 123456));

        $html = $response->getContent();
        $this->assertStringNotContainsString('987654', $html);
        $this->assertStringNotContainsString('Someone Else', $html);
        $this->assertStringNotContainsString('someone.else@example.test', $html);
    }

    public function test_unpublished_projects_and_updates_are_left_out(): void
    {
        Project::factory()->create();
        $hidden = Project::factory()->unpublished()->create();
        ProjectUpdate::factory()->for($hidden)->create(['title_en' => 'Secret update', 'title_mk' => 'Secret update']);
        ProjectUpdate::factory()->for(Project::factory())->draft()->create(['title_en' => 'Draft update', 'title_mk' => 'Draft update']);

        $this->actingAs(User::factory()->create())
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('projects.activeCount', 2)
                ->has('activeProjects', 2)
                ->has('recentUpdates', 0)
            );
    }

    public function test_guests_and_pending_accounts_cannot_open_the_dashboard(): void
    {
        $this->get(route('dashboard'))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->pending()->create())
            ->get(route('dashboard'))
            ->assertRedirect(route('account.pending'));
    }
}
