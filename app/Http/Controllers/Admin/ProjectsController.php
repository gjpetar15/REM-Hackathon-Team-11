<?php

namespace App\Http\Controllers\Admin;

use App\Enums\FigureType;
use App\Enums\ProjectStage;
use App\Enums\ProjectStatus;
use App\Models\Category;
use App\Models\Project;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;
use Throwable;

class ProjectsController
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Project::class);

        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'status' => ['nullable', Rule::in(array_column(ProjectStatus::cases(), 'value'))],
            'published' => ['nullable', Rule::in(['0', '1', 0, 1])],
        ]);
        $search = trim($filters['search'] ?? '');
        $categoryId = $filters['category_id'] ?? '';
        $status = $filters['status'] ?? '';
        $published = isset($filters['published']) ? (string) $filters['published'] : '';

        $projects = Project::query()
            ->with('category')
            ->when($search !== '', fn (Builder $query) => $query->where(function (Builder $query) use ($search): void {
                $query->whereLike('name', "%{$search}%")
                    ->orWhereLike('slug', "%{$search}%")
                    ->orWhereLike('location', "%{$search}%");
            }))
            ->when($categoryId !== '', fn (Builder $query) => $query->where('category_id', $categoryId))
            ->when($status !== '', fn (Builder $query) => $query->where('status', $status))
            ->when($published !== '', fn (Builder $query) => $query->where('is_published', $published === '1'))
            ->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Project $project): array => [
                'id' => $project->id,
                'name' => $project->name,
                'slug' => $project->slug,
                'category' => $project->category->localized('name'),
                'status' => $project->status->value,
                'isPublished' => $project->is_published,
                'progressPct' => $project->progress_pct,
                'coverImageUrl' => $project->coverImageUrl(),
            ]);

        return Inertia::render('admin/projects/index', [
            'projects' => $projects,
            'categories' => $this->categories(),
            'filters' => [
                'search' => $search,
                'categoryId' => (string) $categoryId,
                'status' => $status,
                'published' => $published,
            ],
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', Project::class);

        return Inertia::render('admin/projects/form', [
            'project' => null,
            'categories' => $this->categories(),
            'figureTypes' => $this->figureTypes(),
            'stages' => $this->stages(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('create', Project::class);
        $data = $request->validate($this->rules());
        $newPaths = [];

        try {
            $coverPath = isset($data['cover_image']) ? $this->storeImage($data['cover_image']) : null;
            if ($coverPath !== null) {
                $newPaths[] = $coverPath;
            }

            $galleryPaths = [];
            foreach ($data['gallery_images'] ?? [] as $image) {
                $path = $this->storeImage($image);
                $galleryPaths[] = $path;
                $newPaths[] = $path;
            }

            $projectData = Arr::except($data, ['cover_image', 'gallery_images', 'gallery_paths', 'gallery_paths_present']);
            $projectData['cover_image_path'] = $coverPath;
            $projectData['gallery_paths'] = $galleryPaths === [] ? null : $galleryPaths;
            $projectData = $this->completionData($projectData);

            $project = DB::transaction(fn (): Project => Project::create($projectData));
        } catch (Throwable $exception) {
            if ($newPaths !== []) {
                Storage::disk('s3')->delete($newPaths);
            }

            throw $exception;
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The project was created.')]);

        return to_route('admin.projects.edit', $project);
    }

    public function edit(Project $project): Response
    {
        Gate::authorize('update', $project);
        $project->load('category');

        return Inertia::render('admin/projects/form', [
            'project' => $this->formData($project),
            'categories' => $this->categories(),
            'figureTypes' => $this->figureTypes(),
            'stages' => $this->stages(),
        ]);
    }

    public function update(Request $request, Project $project): RedirectResponse
    {
        Gate::authorize('update', $project);
        $data = $request->validate($this->rules($project));
        $previousPaths = array_filter([
            $project->cover_image_path,
            ...($project->gallery_paths ?? []),
        ]);
        $newPaths = [];

        try {
            $coverPath = $project->cover_image_path;
            if (isset($data['cover_image'])) {
                $coverPath = $this->storeImage($data['cover_image']);
                $newPaths[] = $coverPath;
            }

            $galleryPaths = $request->boolean('gallery_paths_present')
                ? ($data['gallery_paths'] ?? [])
                : ($project->gallery_paths ?? []);
            foreach ($data['gallery_images'] ?? [] as $image) {
                $path = $this->storeImage($image);
                $galleryPaths[] = $path;
                $newPaths[] = $path;
            }

            $projectData = Arr::except($data, ['cover_image', 'gallery_images', 'gallery_paths', 'gallery_paths_present']);
            $projectData['cover_image_path'] = $coverPath;
            $projectData['gallery_paths'] = $galleryPaths === [] ? null : array_values($galleryPaths);
            $projectData = $this->completionData($projectData);

            DB::transaction(fn () => $project->update($projectData));
        } catch (Throwable $exception) {
            if ($newPaths !== []) {
                Storage::disk('s3')->delete($newPaths);
            }

            throw $exception;
        }

        $retainedPaths = array_filter([
            $project->cover_image_path,
            ...($project->gallery_paths ?? []),
        ]);
        foreach (array_diff($previousPaths, $retainedPaths) as $path) {
            Storage::disk(Project::imageDiskForPath($path))->delete($path);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The project was updated.')]);

        return to_route('admin.projects.edit', $project);
    }

    public function togglePublished(Project $project): RedirectResponse
    {
        Gate::authorize('update', $project);
        $project->update(['is_published' => ! $project->is_published]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $project->is_published ? __('The project was published.') : __('The project was unpublished.'),
        ]);

        return to_route('admin.projects.index');
    }

    public function complete(Request $request, Project $project): RedirectResponse
    {
        Gate::authorize('update', $project);
        $data = $request->validate([
            'realized_return_pct' => ['required', 'numeric', 'decimal:0,2', 'between:-9999.99,9999.99'],
            'completed_on' => ['required', 'date'],
        ]);

        $project->update($this->completionData([
            ...$data,
            'status' => ProjectStatus::Completed,
        ], $project));

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The project was marked as completed.')]);

        return to_route('admin.projects.edit', $project);
    }

    /**
     * @return array<string, list<mixed>>
     */
    private function rules(?Project $project = null): array
    {
        $existingGalleryPaths = $project->gallery_paths ?? [];

        return [
            'slug' => ['required', 'string', 'max:255', Rule::unique('projects', 'slug')->ignore($project?->id)],
            'name' => ['required', 'string', 'max:255'],
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'location' => ['nullable', 'string', 'max:255'],
            'summary_mk' => ['required', 'string'],
            'summary_en' => ['nullable', 'string'],
            'description_mk' => ['nullable', 'string'],
            'description_en' => ['nullable', 'string'],
            'status' => ['required', Rule::enum(ProjectStatus::class)],
            'invested_amount_eur' => ['required', 'numeric', 'decimal:0,2', 'between:0,999999999999.99'],
            'target_value_eur' => ['nullable', 'numeric', 'decimal:0,2', 'between:0,999999999999.99'],
            'target_return_pct' => ['nullable', 'numeric', 'decimal:0,2', 'between:-9999.99,9999.99'],
            'realized_return_pct' => ['required_if:status,completed', 'nullable', 'numeric', 'decimal:0,2', 'between:-9999.99,9999.99'],
            'progress_pct' => ['required', 'integer', 'between:0,100'],
            'stage' => ['nullable', Rule::enum(ProjectStage::class)],
            'figure_type' => ['required', Rule::enum(FigureType::class)],
            'started_on' => ['nullable', 'date'],
            'completed_on' => ['required_if:status,completed', 'nullable', 'date'],
            'is_published' => ['required', 'boolean'],
            'cover_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'gallery_images' => ['nullable', 'array', 'max:10'],
            'gallery_images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'gallery_paths_present' => ['sometimes', 'boolean'],
            'gallery_paths' => ['sometimes', 'array'],
            'gallery_paths.*' => ['string', Rule::in($existingGalleryPaths)],
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function completionData(array $data, ?Project $project = null): array
    {
        if (($data['status'] ?? null) === ProjectStatus::Completed || ($data['status'] ?? null) === ProjectStatus::Completed->value) {
            $data['status'] = ProjectStatus::Completed;
            $data['progress_pct'] = 100;

            $categoryId = $data['category_id'] ?? $project?->category_id;
            $categorySlug = $categoryId === null
                ? null
                : Category::query()->whereKey($categoryId)->value('slug');

            $hasPropertyStage = ($data['stage'] ?? $project?->stage) !== null
                && ($data['stage'] ?? $project?->stage) !== '';

            if ($hasPropertyStage || in_array($categorySlug, ['rental-resale', 'renovation', 'furnishing-rental'], true)) {
                $data['stage'] = ProjectStage::IncomeReturn;
            }
        }

        return $data;
    }

    /**
     * @return list<array{id: int, name: string}>
     */
    private function categories(): array
    {
        $locale = app()->getLocale();

        return array_values(Category::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Category $category): array => [
                'id' => $category->id,
                'name' => $locale === 'mk' ? $category->name_mk : $category->name_en,
            ])
            ->all());
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    private function figureTypes(): array
    {
        return array_map(
            fn (FigureType $type): array => ['value' => $type->value, 'label' => __(ucfirst($type->value))],
            FigureType::cases(),
        );
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    private function stages(): array
    {
        return array_map(
            fn (ProjectStage $stage): array => ['value' => $stage->value, 'label' => __($this->stageLabel($stage))],
            ProjectStage::cases(),
        );
    }

    /**
     * @return array<string, mixed>
     */
    private function formData(Project $project): array
    {
        return [
            'id' => $project->id,
            'slug' => $project->slug,
            'name' => $project->name,
            'category_id' => (string) $project->category_id,
            'location' => $project->location,
            'summary_mk' => $project->summary_mk,
            'summary_en' => $project->summary_en,
            'description_mk' => $project->description_mk,
            'description_en' => $project->description_en,
            'status' => $project->status->value,
            'invested_amount_eur' => $project->invested_amount_eur,
            'target_value_eur' => $project->target_value_eur,
            'target_return_pct' => $project->target_return_pct,
            'realized_return_pct' => $project->realized_return_pct,
            'progress_pct' => $project->progress_pct,
            'stage' => $project->stage->value ?? '',
            'figure_type' => $project->figure_type->value,
            'started_on' => $project->started_on?->toDateString(),
            'completed_on' => $project->completed_on?->toDateString(),
            'is_published' => $project->is_published,
            'coverImageUrl' => $project->coverImageUrl(),
            'gallery' => collect($project->gallery_paths ?? [])
                ->map(fn (string $path): array => ['path' => $path, 'url' => Storage::disk(Project::imageDiskForPath($path))->url($path)])
                ->values()
                ->all(),
            'gallery_paths' => $project->gallery_paths ?? [],
        ];
    }

    private function storeImage(UploadedFile $image): string
    {
        if (config('filesystems.disks.s3.bucket') !== 'project-images') {
            throw new RuntimeException('The S3 disk must target the project-images bucket.');
        }

        $path = $image->storePublicly('admin-project-images', 's3');

        if (! is_string($path) || $path === '') {
            throw new RuntimeException('Unable to store the project image on the S3 disk.');
        }

        return $path;
    }

    private function stageLabel(ProjectStage $stage): string
    {
        return match ($stage) {
            ProjectStage::Identification => __('Identification'),
            ProjectStage::Acquisition => __('Acquisition'),
            ProjectStage::RenovationFurnishing => __('Renovation & furnishing'),
            ProjectStage::ManagementRental => __('Rental management'),
            ProjectStage::IncomeReturn => __('Income & return'),
        };
    }
}
