<?php

namespace Tests\Feature\Dashboard;

use App\Models\Allocation;
use App\Models\Payment;
use App\Models\Project;
use App\Models\ProjectUpdate;
use App\Models\User;
use Database\Seeders\DemoContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Investor dashboard (brief §03, task 18): balance, money per category,
 * portfolio KPIs and recent activity, built from the signed-in investor's
 * own payments and allocations only.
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

    public function test_the_seeded_investor_sees_their_balance_and_money_per_category(): void
    {
        $this->seedDemoContent();

        $investor = User::where('email', 'investor.submitted@rem-invest.test')->firstOrFail();

        $this->actingAs($investor)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                // Figma 18.3 / 18.4: 200.000 € paid, 120.000 € confirmed, 30.000 € pending, 50.000 € free.
                ->where('balance.paidEur', 200000)
                ->where('balance.confirmedEur', 120000)
                ->where('balance.pendingEur', 30000)
                ->where('balance.unallocatedEur', 50000)
                // Catalogue order: rental & resale 40.000 €, renovation 30.000 €, construction 80.000 €.
                ->has('portfolio.categories', 3)
                ->where('portfolio.categories.0.amountEur', 40000)
                ->where('portfolio.categories.1.amountEur', 30000)
                ->where('portfolio.categories.2.amountEur', 80000)
                ->where('portfolio.weightedReturnPct', fn (float $value) => round($value, 1) === 27.4)
                ->where('portfolio.returnFigureType', 'simulated')
                ->where('portfolio.projectCount', 3)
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

    public function test_a_brand_new_investor_sees_an_empty_balance_with_project_figures(): void
    {
        $this->seedDemoContent();

        $this->actingAs(User::factory()->create())
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('balance.paidEur', 0)
                ->where('balance.unallocatedEur', 0)
                ->where('portfolio', null)
                ->where('projects.activeCount', 6)
                ->where('projects.completedCount', 7)
                ->has('recentUpdates', 5)
            );
    }

    public function test_pending_allocations_count_as_allocated_money(): void
    {
        $this->seedDemoContent();

        $investor = User::where('email', 'investor.draft@rem-invest.test')->firstOrFail();

        $this->actingAs($investor)
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('balance.paidEur', 100000)
                ->where('balance.confirmedEur', 0)
                ->where('balance.pendingEur', 70000)
                ->where('balance.unallocatedEur', 30000)
                ->has('portfolio.categories', 2)
            );
    }

    public function test_the_response_contains_only_the_signed_in_investors_money(): void
    {
        $project = Project::factory()->create();

        $me = User::factory()->create(['name' => 'Ana Owner']);
        Payment::factory()->for($me, 'investor')->create(['amount_eur' => 123456]);
        Allocation::factory()->for($me, 'investor')->for($project)->create(['amount_eur' => 23456]);

        $other = User::factory()->create(['name' => 'Someone Else', 'email' => 'someone.else@example.test']);
        Payment::factory()->for($other, 'investor')->create(['amount_eur' => 987654]);
        Allocation::factory()->for($other, 'investor')->for($project)->confirmed()->create(['amount_eur' => 876543]);

        $response = $this->actingAs($me)->get(route('dashboard'));

        $response->assertInertia(fn (Assert $page) => $page
            ->where('balance.paidEur', 123456)
            ->where('balance.pendingEur', 23456)
            ->where('portfolio.categories.0.amountEur', 23456));

        $html = $response->getContent();
        $this->assertStringNotContainsString('987654', $html);
        $this->assertStringNotContainsString('876543', $html);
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

    public function test_guests_and_invited_accounts_cannot_open_the_dashboard(): void
    {
        $this->get(route('dashboard'))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->pending()->create())
            ->get(route('dashboard'))
            ->assertRedirect(route('login'));
    }
}
