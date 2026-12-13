<?php

namespace Tests\Feature;

use App\Enums\AuditAction;
use App\Enums\CategoryIcon;
use App\Enums\ProjectStage;
use App\Enums\ProjectStatus;
use App\Models\Allocation;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\Project;
use App\Models\ProjectUpdate;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Symfony\Component\HttpFoundation\File\UploadedFile as BaseUploadedFile;
use Tests\TestCase;

class AdminCatalogueTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_a_bilingual_category_and_the_creation_is_audited(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->post(route('admin.categories.store'), [
                'slug' => 'apartment-rental',
                'name_mk' => 'Издавање станови',
                'name_en' => 'Apartment rental',
                'description_mk' => 'Станбени имоти.',
                'description_en' => 'Residential properties.',
                'icon' => 'building',
                'historical_return_pct' => '8.25',
                'return_period_label' => '2020–2026',
                'return_figure_type' => 'historical',
                'sort_order' => 12,
                'is_active' => true,
            ])
            ->assertRedirect(route('admin.categories.index'));

        $category = Category::query()->where('slug', 'apartment-rental')->firstOrFail();
        $this->assertSame('Издавање станови', $category->name_mk);
        $this->assertSame('Apartment rental', $category->name_en);
        $this->assertSame('8.25', $category->historical_return_pct);
        $this->assertDatabaseHas('audit_logs', [
            'actor_id' => $admin->id,
            'auditable_type' => 'category',
            'auditable_id' => $category->id,
            'action' => AuditAction::Created->value,
        ]);

        $this->get(route('admin.categories.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/categories/index')
                ->where('categories.data.0.slug', 'apartment-rental')
                ->where('categories.data.0.icon', 'building')
                ->where('categories.data.0.returnFigureType', 'historical'));
    }

    public function test_the_category_form_offers_the_icons_to_pick_from(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->get(route('admin.categories.create'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/categories/form')
                ->has('icons', count(CategoryIcon::cases()))
                ->where('icons.0', ['value' => 'building', 'label' => 'Building'])
                ->where('icons.8', ['value' => 'hard-hat', 'label' => 'Hard hat']));

        $this->get(route('admin.categories.edit', Category::factory()->create()))
            ->assertInertia(fn (Assert $page) => $page->has('icons', count(CategoryIcon::cases())));
    }

    public function test_a_category_icon_must_be_one_of_the_offered_icons(): void
    {
        $admin = User::factory()->admin()->create();
        $category = Category::factory()->create(['icon' => 'building']);

        $this->actingAs($admin)
            ->put(route('admin.categories.update', $category), [
                'slug' => $category->slug,
                'name_mk' => $category->name_mk,
                'name_en' => $category->name_en,
                'icon' => 'rocket',
                'return_figure_type' => 'historical',
                'sort_order' => 1,
                'is_active' => true,
            ])
            ->assertSessionHasErrors('icon');

        $this->assertSame('building', $category->fresh()?->icon);
    }

    public function test_icon_and_figure_type_changes_read_as_names_in_the_audit_log(): void
    {
        $admin = User::factory()->admin()->create(['locale' => 'en']);
        $category = Category::factory()->create(['icon' => 'building', 'return_figure_type' => 'historical']);

        $this->actingAs($admin)
            ->put(route('admin.categories.update', $category), [
                'slug' => $category->slug,
                'name_mk' => $category->name_mk,
                'name_en' => $category->name_en,
                'description_mk' => $category->description_mk,
                'description_en' => $category->description_en,
                'icon' => 'hard-hat',
                'historical_return_pct' => $category->historical_return_pct,
                'return_period_label' => $category->return_period_label,
                'return_figure_type' => 'simulated',
                'sort_order' => $category->sort_order,
                'is_active' => true,
            ])
            ->assertRedirect(route('admin.categories.index'));

        $this->get(route('admin.audit-log.index'))
            ->assertInertia(function (Assert $page): void {
                $changes = collect($page->toArray()['props']['entries']['data'][0]['changes'])->keyBy('field');

                $this->assertSame(['kind' => 'text', 'value' => 'Building'], $changes['Icon']['from']);
                $this->assertSame(['kind' => 'text', 'value' => 'Hard hat'], $changes['Icon']['to']);
                $this->assertSame(['kind' => 'text', 'value' => 'Estimated'], $changes['Figure type']['to']);
            });
    }

    public function test_category_return_edits_change_the_investors_dashboard_and_analytics_and_are_audited(): void
    {
        $admin = User::factory()->admin()->create();
        $investor = User::factory()->create();
        $category = Category::factory()->create(['historical_return_pct' => 12]);
        Allocation::factory()->for($investor, 'investor')
            ->for(Project::factory()->for($category))
            ->confirmed()
            ->create(['amount_eur' => 50000]);

        $this->actingAs($investor)
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page->where('portfolio.weightedReturnPct', 12));

        $this->actingAs($admin)
            ->put(route('admin.categories.update', $category), [
                'slug' => $category->slug,
                'name_mk' => $category->name_mk,
                'name_en' => $category->name_en,
                'description_mk' => $category->description_mk,
                'description_en' => $category->description_en,
                'icon' => $category->icon,
                'historical_return_pct' => '34.60',
                'return_period_label' => '2019–2026',
                'return_figure_type' => 'historical',
                'sort_order' => $category->sort_order,
                'is_active' => true,
            ])
            ->assertRedirect(route('admin.categories.index'));

        $this->actingAs($investor)
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page->where('portfolio.weightedReturnPct', 34.6));

        $this->get(route('analytics.index'))
            ->assertInertia(fn (Assert $page) => $page->where('portfolio.weightedReturnPct', 34.6));

        $this->assertDatabaseHas('audit_logs', [
            'actor_id' => $admin->id,
            'auditable_type' => 'category',
            'auditable_id' => $category->id,
            'action' => AuditAction::Updated->value,
        ]);
        $this->assertSame(
            '34.60',
            AuditLog::query()
                ->where('actor_id', $admin->id)
                ->where('auditable_type', 'category')
                ->where('auditable_id', $category->id)
                ->where('action', AuditAction::Updated->value)
                ->firstOrFail()
                ->new_values['historical_return_pct'],
        );
    }

    public function test_admin_can_create_a_project_with_a_valid_s3_image_and_publish_it_for_investors(): void
    {
        Storage::fake('s3');
        config(['filesystems.disks.s3.bucket' => 'project-images']);

        $admin = User::factory()->admin()->create();
        $investor = User::factory()->create();
        $category = Category::factory()->create();

        $this->actingAs($admin)
            ->post(route('admin.projects.store'), [
                ...$this->projectData($category),
                'is_published' => false,
                'cover_image' => $this->fakePng(),
            ])
            ->assertRedirect();

        $project = Project::query()->where('slug', 'new-residence')->firstOrFail();
        $this->assertNotNull($project->cover_image_path);
        $this->assertStringStartsWith('admin-project-images/', $project->cover_image_path);
        Storage::disk('s3')->assertExists($project->cover_image_path);
        $this->assertDatabaseHas('audit_logs', [
            'actor_id' => $admin->id,
            'auditable_type' => 'project',
            'auditable_id' => $project->id,
            'action' => AuditAction::Created->value,
        ]);
        $this->actingAs($admin)
            ->get(route('admin.projects.edit', $project))
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/projects/form')
                ->where('project.stage', ''));
        $this->put(route('admin.projects.update', $project), [
            ...$this->projectData($category),
            'gallery_paths_present' => true,
            'gallery_paths' => [],
        ])->assertRedirect(route('admin.projects.edit', $project));
        $this->assertSame($project->cover_image_path, $project->refresh()->cover_image_path);
        Storage::disk('s3')->assertExists($project->cover_image_path);

        $this->actingAs($investor)
            ->get(route('projects.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->has('projects.data', 0));
        $this->get(route('projects.show', $project->slug))->assertNotFound();

        $this->actingAs($admin)
            ->patch(route('admin.projects.publish', $project))
            ->assertRedirect(route('admin.projects.index'));

        $this->assertDatabaseHas('audit_logs', [
            'actor_id' => $admin->id,
            'auditable_type' => 'project',
            'auditable_id' => $project->id,
            'action' => AuditAction::Updated->value,
        ]);

        $this->actingAs($investor)
            ->get(route('projects.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('projects.data.0.slug', 'new-residence'));
        $this->get(route('projects.show', $project->slug))
            ->assertInertia(fn (Assert $page) => $page
                ->component('projects/show')
                ->where('project.slug', 'new-residence'));
    }

    public function test_project_rules_reject_invalid_progress_amounts_and_unsupported_images(): void
    {
        Storage::fake('s3');
        config(['filesystems.disks.s3.bucket' => 'project-images']);

        $admin = User::factory()->admin()->create();
        $category = Category::factory()->create();

        $this->actingAs($admin)
            ->from(route('admin.projects.create'))
            ->post(route('admin.projects.store'), [
                ...$this->projectData($category),
                'invested_amount_eur' => '-1',
                'progress_pct' => 101,
                'cover_image' => UploadedFile::fake()->create('script.txt', 10, 'text/plain'),
            ])
            ->assertSessionHasErrors(['invested_amount_eur', 'progress_pct', 'cover_image']);

        $this->assertDatabaseMissing('projects', ['slug' => 'new-residence']);
        Storage::disk('s3')->assertDirectoryEmpty('admin-project-images');

        $this->actingAs($admin)
            ->from(route('admin.projects.create'))
            ->post(route('admin.projects.store'), [
                ...$this->projectData($category),
                'cover_image' => $this->fakePng(5 * 1024 * 1024 + 1),
            ])
            ->assertSessionHasErrors('cover_image');

        $this->assertDatabaseMissing('projects', ['slug' => 'new-residence']);
        Storage::disk('s3')->assertDirectoryEmpty('admin-project-images');
    }

    public function test_marking_a_property_project_complete_requires_result_and_date_and_sets_its_final_stage(): void
    {
        $admin = User::factory()->admin()->create();
        $category = Category::factory()->create(['slug' => 'renovation']);
        $project = Project::factory()->for($category)->create([
            'stage' => ProjectStage::ManagementRental,
        ]);

        $this->actingAs($admin)
            ->patch(route('admin.projects.complete', $project), [
                'completed_on' => '2026-12-01',
            ])
            ->assertSessionHasErrors('realized_return_pct');

        $this->patch(route('admin.projects.complete', $project), [
            'realized_return_pct' => 29.4,
        ])
            ->assertSessionHasErrors('completed_on');

        $this->patch(route('admin.projects.complete', $project), [
            'realized_return_pct' => 29.4,
            'completed_on' => '2026-12-01',
        ])->assertRedirect(route('admin.projects.edit', $project));

        $project->refresh();
        $this->assertSame(ProjectStatus::Completed, $project->status);
        $this->assertSame(ProjectStage::IncomeReturn, $project->stage);
        $this->assertSame(100, $project->progress_pct);
        $this->assertSame('29.40', $project->realized_return_pct);
        $this->assertSame('2026-12-01', $project->completed_on?->toDateString());
        $this->assertDatabaseHas('audit_logs', [
            'actor_id' => $admin->id,
            'auditable_type' => 'project',
            'auditable_id' => $project->id,
            'action' => AuditAction::Updated->value,
        ]);
    }

    public function test_project_updates_can_be_created_edited_and_deleted_with_audit_entries(): void
    {
        $admin = User::factory()->admin()->create();
        $project = Project::factory()->create();

        $this->actingAs($admin)
            ->post(route('admin.updates.store', $project), [
                'title_mk' => 'Нова фаза',
                'title_en' => 'New phase',
                'body_mk' => 'Опис на напредокот.',
                'body_en' => 'Progress details.',
                'kind' => 'milestone',
                'published_at' => now()->toDateTimeString(),
            ])
            ->assertRedirect(route('admin.updates.index', ['project_id' => $project->id]));

        $update = ProjectUpdate::query()->where('project_id', $project->id)->firstOrFail();
        $this->assertSame($admin->id, $update->created_by);
        $this->assertDatabaseHas('audit_logs', [
            'actor_id' => $admin->id,
            'auditable_type' => 'project_update',
            'auditable_id' => $update->id,
            'action' => AuditAction::Created->value,
        ]);
        $investor = User::factory()->create();
        $this->actingAs($investor)
            ->get(route('projects.show', $project->slug))
            ->assertInertia(fn (Assert $page) => $page
                ->where('updates.0.title', 'Нова фаза'));

        $this->actingAs($admin)
            ->put(route('admin.updates.update', [$project, $update]), [
                'title_mk' => 'Ажурирана фаза',
                'title_en' => 'Updated phase',
                'body_mk' => null,
                'body_en' => null,
                'kind' => 'progress',
                'published_at' => null,
            ])
            ->assertRedirect(route('admin.updates.index', ['project_id' => $project->id]));

        $this->assertSame('Ажурирана фаза', $update->refresh()->title_mk);

        $this->actingAs($admin)
            ->delete(route('admin.updates.destroy', [$project, $update]))
            ->assertRedirect(route('admin.updates.index', ['project_id' => $project->id]));

        $this->assertModelMissing($update);
        $this->assertSame(3, AuditLog::query()
            ->where('auditable_type', 'project_update')
            ->where('auditable_id', $update->id)
            ->where('actor_id', $admin->id)
            ->count());
    }

    public function test_a_new_update_can_be_started_without_a_project_and_the_admin_picks_one(): void
    {
        $admin = User::factory()->admin()->create();
        $first = Project::factory()->create(['name' => 'Aurora Residence']);
        $second = Project::factory()->create(['name' => 'Blue Harbour']);

        // "All projects" in the list: the form asks which project.
        $this->actingAs($admin)
            ->get(route('admin.updates.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/updates/form')
                ->where('project', null)
                ->where('update', null)
                ->has('projects', 2)
                ->where('projects.0.name', 'Aurora Residence'));

        // Filtered to one project: it comes pre-selected.
        $this->get(route('admin.updates.create', ['project_id' => $second->id]))
            ->assertInertia(fn (Assert $page) => $page
                ->where('project.id', $second->id)
                ->where('project.name', 'Blue Harbour'));

        $this->post(route('admin.updates.store', $first), [
            'title_mk' => 'Почеток на градба',
            'kind' => 'news',
        ])->assertRedirect(route('admin.updates.index', ['project_id' => $first->id]));

        $this->assertDatabaseHas('project_updates', ['project_id' => $first->id, 'title_mk' => 'Почеток на градба']);
    }

    public function test_investors_cannot_view_or_mutate_admin_catalogue_routes(): void
    {
        $investor = User::factory()->create();
        $category = Category::factory()->create();
        $project = Project::factory()->create();
        $update = ProjectUpdate::factory()->for($project)->create();

        $this->actingAs($investor)
            ->get(route('admin.categories.index'))
            ->assertForbidden();

        $this->post(route('admin.categories.store'), [])
            ->assertForbidden();

        $this->put(route('admin.categories.update', $category), [])
            ->assertForbidden();

        $this->get(route('admin.projects.index'))
            ->assertForbidden();

        $this->post(route('admin.projects.store'), [])
            ->assertForbidden();

        $this->patch(route('admin.projects.publish', $project))
            ->assertForbidden();

        $this->get(route('admin.updates.index'))
            ->assertForbidden();

        $this->post(route('admin.updates.store', $project), [])
            ->assertForbidden();

        $this->delete(route('admin.updates.destroy', [$project, $update]))
            ->assertForbidden();
    }

    /**
     * @return array<string, mixed>
     */
    private function projectData(Category $category): array
    {
        return [
            'slug' => 'new-residence',
            'name' => 'New Residence',
            'category_id' => $category->id,
            'location' => 'Skopje',
            'summary_mk' => 'Нов проект',
            'summary_en' => 'A new project',
            'description_mk' => null,
            'description_en' => null,
            'status' => 'active',
            'invested_amount_eur' => '100000.00',
            'target_value_eur' => '125000.00',
            'target_return_pct' => '25.00',
            'realized_return_pct' => null,
            'progress_pct' => 25,
            'stage' => null,
            'figure_type' => 'simulated',
            'started_on' => '2026-01-01',
            'completed_on' => null,
            'is_published' => false,
        ];
    }

    private function fakePng(int $extraBytes = 0): BaseUploadedFile
    {
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l2cAAAAASUVORK5CYII=', true) ?: '';

        return UploadedFile::fake()->createWithContent(
            'residence.png',
            $png.str_repeat('x', $extraBytes),
        );
    }
}
