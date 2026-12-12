<?php

namespace Tests\Feature;

use App\Enums\AuditAction;
use App\Enums\ProjectStage;
use App\Enums\ProjectStatus;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\InvestmentPlan;
use App\Models\PlanAllocation;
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
                ->where('categories.data.0.slug', 'apartment-rental'));
    }

    public function test_category_return_edits_change_the_investors_dashboard_and_analytics_and_are_audited(): void
    {
        $admin = User::factory()->admin()->create();
        $investor = User::factory()->create();
        $category = Category::factory()->create(['historical_return_pct' => 12]);
        $plan = InvestmentPlan::factory()->for($investor, 'investor')->create();
        PlanAllocation::factory()->for($plan, 'plan')->for($category)->create(['percent' => 100]);

        $this->actingAs($investor)
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page->where('plan.weightedReturnPct', 12));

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
            ->assertInertia(fn (Assert $page) => $page->where('plan.weightedReturnPct', 34.6));

        $this->get(route('analytics.index'))
            ->assertInertia(fn (Assert $page) => $page->where('plan.weightedReturnPct', 34.6));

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
