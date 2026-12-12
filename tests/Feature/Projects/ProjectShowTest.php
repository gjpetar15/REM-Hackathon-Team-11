<?php

namespace Tests\Feature\Projects;

use App\Enums\UpdateKind;
use App\Models\Project;
use App\Models\ProjectUpdate;
use App\Models\User;
use Database\Seeders\DemoContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProjectShowTest extends TestCase
{
    use RefreshDatabase;

    private function seedDemo(): void
    {
        Storage::fake('public');
        $this->seed(DemoContentSeeder::class);
    }

    public function test_every_seeded_project_opens_from_its_card(): void
    {
        $this->seedDemo();
        $this->actingAs(User::factory()->create());

        $projects = Project::query()->published()->get();
        $this->assertCount(13, $projects);

        foreach ($projects as $project) {
            $this->get(route('projects.show', $project->slug))
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->component('projects/show')
                    ->where('project.slug', $project->slug)
                    ->where('project.name', $project->name));
        }
    }

    public function test_the_stepper_stage_and_the_completed_outcome_match_the_seeded_projects(): void
    {
        $this->seedDemo();
        $this->actingAs(User::factory()->create());

        $expected = [
            // slug => [stage, outcome]
            'diamond-residence-18' => ['renovation_furnishing', null],
            'grand-river-apartments' => ['management_rental', null],
            'sky-city-suites' => ['renovation_furnishing', null],
            'urban-living-development' => [null, null],
            'balkan-growth-portfolio' => [null, null],
            'hospitality-growth' => [null, null],
            'central-flip-01' => ['income_return', 'sold'],
            'old-bazaar-residence' => ['income_return', 'income_return'],
            'balkan-value-portfolio' => [null, 'realized'],
        ];

        foreach ($expected as $slug => [$stage, $outcome]) {
            $this->get(route('projects.show', $slug))
                ->assertInertia(fn (Assert $page) => $page
                    ->where('project.stage', $stage)
                    ->where('project.outcome', $outcome));
        }
    }

    public function test_figures_carry_their_types_and_realized_returns_only_show_when_completed(): void
    {
        $this->actingAs(User::factory()->create());
        $active = Project::factory()->create(['target_return_pct' => 32.4, 'realized_return_pct' => 10]);
        $completed = Project::factory()->completed()->create();

        $this->get(route('projects.show', $active->slug))
            ->assertInertia(fn (Assert $page) => $page
                ->where('project.figure_type', 'simulated')
                ->where('project.target_return_pct', '32.40')
                ->where('project.realized_return_pct', null)
                ->where('project.return_type', 'target'));

        $this->get(route('projects.show', $completed->slug))
            ->assertInertia(fn (Assert $page) => $page
                ->where('project.realized_return_pct', '29.40')
                ->where('project.return_type', 'actual')
                ->whereType('project.completed_on', 'string'));
    }

    public function test_only_published_updates_are_listed_newest_first_in_the_users_language(): void
    {
        $project = Project::factory()->create();
        ProjectUpdate::factory()->for($project)->create(['title_en' => 'Older', 'published_at' => now()->subDays(5)]);
        ProjectUpdate::factory()->for($project)->create(['title_en' => 'Newer', 'kind' => UpdateKind::Milestone, 'published_at' => now()->subDay()]);
        ProjectUpdate::factory()->for($project)->draft()->create(['title_en' => 'Draft']);
        ProjectUpdate::factory()->for($project)->create(['title_en' => 'Scheduled', 'published_at' => now()->addDay()]);

        $this->actingAs(User::factory()->create())
            ->withSession(['locale' => 'en'])
            ->get(route('projects.show', $project->slug))
            ->assertInertia(fn (Assert $page) => $page
                ->has('updates', 2)
                ->where('updates.0.title', 'Newer')
                ->where('updates.0.kind', 'milestone')
                ->where('updates.1.title', 'Older'));
    }

    public function test_the_description_falls_back_to_the_summary_but_never_repeats_the_name(): void
    {
        $this->actingAs(User::factory()->create());
        $withSummary = Project::factory()->create(['summary_mk' => 'Целосно реновирање на стан.', 'description_mk' => null]);
        $nameOnly = Project::factory()->create(['summary_mk' => null, 'description_mk' => null]);
        $nameOnly->forceFill(['summary_mk' => $nameOnly->name])->save();

        $this->get(route('projects.show', $withSummary->slug))
            ->assertInertia(fn (Assert $page) => $page->where('project.description', 'Целосно реновирање на стан.'));

        $this->get(route('projects.show', $nameOnly->slug))
            ->assertInertia(fn (Assert $page) => $page->where('project.description', null));
    }

    public function test_an_unknown_slug_shows_the_not_found_page(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('projects.show', 'does-not-exist'))
            ->assertNotFound()
            ->assertInertia(fn (Assert $page) => $page->component('projects/not-found'));
    }

    public function test_an_unpublished_project_is_a_404_for_investors_but_visible_to_admins(): void
    {
        $project = Project::factory()->unpublished()->create();

        $this->actingAs(User::factory()->create())
            ->get(route('projects.show', $project->slug))
            ->assertNotFound()
            ->assertInertia(fn (Assert $page) => $page->component('projects/not-found'));

        $this->actingAs(User::factory()->admin()->create())
            ->get(route('projects.show', $project->slug))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('project.is_published', false));
    }

    public function test_the_page_is_behind_login_and_the_approval_gate(): void
    {
        $project = Project::factory()->create();

        $this->get(route('projects.show', $project->slug))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->pending()->create())
            ->get(route('projects.show', $project->slug))
            ->assertRedirect(route('account.pending'));
    }
}
