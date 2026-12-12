<?php

namespace Tests\Feature\Projects;

use App\Models\Category;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProjectsIndexTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();
    }

    public function test_only_published_projects_are_listed_and_latest_projects_come_first(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('projects/cover.jpg', 'image');
        $category = Category::factory()->create();
        $newest = Project::factory()->for($category)->create([
            'slug' => 'newest-project',
            'cover_image_path' => 'projects/cover.jpg',
            'updated_at' => now(),
        ]);
        $older = Project::factory()->for($category)->create([
            'slug' => 'older-project',
            'updated_at' => now()->subDay(),
        ]);
        $completed = Project::factory()->for($category)->completed()->create();
        Project::factory()->for($category)->unpublished()->create();

        $this->actingAs(User::factory()->create())
            ->get(route('projects.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('projects/index')
                ->where('counts.active', 2)
                ->where('counts.completed', 1)
                ->where('projects.data.0.slug', $newest->slug)
                ->where('projects.data.0.return_type', 'target')
                ->where('projects.data.0.cover_image_url', Storage::disk('public')->url('projects/cover.jpg'))
                ->where('projects.data.1.slug', $older->slug)
                ->etc());

        $this->actingAs(User::factory()->create())
            ->get(route('projects.index', ['status' => 'completed']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('projects.data.0.slug', $completed->slug)
                ->where('projects.data.0.return_type', 'actual')
                ->where('projects.data.0.return_pct', $completed->realized_return_pct)
                ->etc());
    }

    public function test_search_and_category_filters_combine_and_remain_in_page_props(): void
    {
        $renovation = Category::factory()->create(['slug' => 'renovation']);
        $rental = Category::factory()->create(['slug' => 'rental']);
        $active = Project::factory()->for($renovation)->create([
            'slug' => 'lakeside-active',
            'name' => 'Lakeside Residence',
            'location' => 'Ohrid',
        ]);
        $completed = Project::factory()->for($renovation)->completed()->create([
            'slug' => 'ohrid-completed',
            'name' => 'Ohrid Heights',
            'location' => 'Skopje',
        ]);
        Project::factory()->for($rental)->completed()->create([
            'slug' => 'ohrid-rental',
            'name' => 'Ohrid Rental',
            'location' => 'Ohrid',
        ]);

        $this->actingAs(User::factory()->create())
            ->get(route('projects.index', [
                'status' => 'completed',
                'q' => 'Ohrid',
                'category' => 'renovation',
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters.status', 'completed')
                ->where('filters.q', 'Ohrid')
                ->where('filters.category', 'renovation')
                ->where('counts.active', 1)
                ->where('counts.completed', 1)
                ->has('projects.data', 1)
                ->where('projects.data.0.slug', $completed->slug)
                ->etc());

        $this->actingAs(User::factory()->create())
            ->get(route('projects.index', [
                'status' => 'active',
                'q' => 'Ohrid',
                'category' => 'renovation',
            ]))
            ->assertInertia(fn (Assert $page) => $page
                ->has('projects.data', 1)
                ->where('projects.data.0.slug', $active->slug)
                ->etc());
    }

    public function test_no_matching_projects_returns_an_empty_page_with_filtered_counts(): void
    {
        Category::factory()->create(['slug' => 'renovation']);

        $this->actingAs(User::factory()->create())
            ->get(route('projects.index', [
                'q' => 'no matching project',
                'category' => 'renovation',
            ]))
            ->assertInertia(fn (Assert $page) => $page
                ->where('counts.active', 0)
                ->where('counts.completed', 0)
                ->has('projects.data', 0)
                ->etc());
    }

    public function test_the_project_card_link_opens_the_project_detail_page(): void
    {
        // Task 11 replaced the route stub: the detail page needs a real, published project.
        $project = Project::factory()->create(['slug' => 'diamond-residence-18']);

        $this->actingAs(User::factory()->create())
            ->get(route('projects.show', $project->slug))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('projects/show'));
    }
}
