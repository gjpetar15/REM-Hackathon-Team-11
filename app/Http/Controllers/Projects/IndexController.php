<?php

namespace App\Http\Controllers\Projects;

use App\Enums\FigureType;
use App\Enums\ProjectStage;
use App\Enums\ProjectStatus;
use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Project;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class IndexController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $filters = $request->validate([
            'status' => ['nullable', Rule::in(['active', 'completed'])],
            'q' => ['nullable', 'string', 'max:100'],
            'category' => ['nullable', Rule::exists('categories', 'slug')->where('is_active', true)],
        ]);
        $status = $filters['status'] ?? ProjectStatus::Active->value;
        $search = trim($filters['q'] ?? '');
        $categorySlug = $filters['category'] ?? '';

        $query = Project::query()
            ->published()
            ->with('category')
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $query->whereLike('name', "%{$search}%")
                        ->orWhereLike('location', "%{$search}%");
                });
            })
            ->when($categorySlug !== '', fn (Builder $query) => $query->whereHas(
                'category',
                fn (Builder $query) => $query->where('slug', $categorySlug),
            ));

        $counts = [
            ProjectStatus::Active->value => (clone $query)->where('status', ProjectStatus::Active)->count(),
            ProjectStatus::Completed->value => (clone $query)->where('status', ProjectStatus::Completed)->count(),
        ];

        $imageDisk = config('filesystems.default') === 's3' ? 's3' : 'public';
        $locale = app()->getLocale();
        $projects = (clone $query)
            ->where('status', $status)
            ->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->paginate(4)
            ->withQueryString()
            ->through(function (Project $project) use ($imageDisk, $locale): array {
                $category = $project->category;
                $completed = $project->status === ProjectStatus::Completed;

                return [
                    'slug' => $project->slug,
                    'name' => $project->name,
                    'location' => $project->location,
                    'category' => $locale === 'mk' ? $category->name_mk : $category->name_en,
                    'cover_image_url' => $project->cover_image_path === null
                        ? null
                        : Storage::disk($imageDisk)->url($project->cover_image_path),
                    'status' => $project->status->value,
                    'invested_amount_eur' => $project->invested_amount_eur,
                    'target_value_eur' => $project->target_value_eur,
                    'return_pct' => $completed
                        ? $project->realized_return_pct
                        : $project->target_return_pct,
                    'return_type' => $completed ? FigureType::Actual->value : FigureType::Target->value,
                    'stage_label' => $completed ? null : match (true) {
                        $project->stage === ProjectStage::ManagementRental => 'Renting',
                        $category->slug === 'furnishing-rental' => 'Furnishing',
                        $category->slug === 'construction' => 'Construction',
                        default => 'In progress',
                    },
                    'progress_pct' => $project->progress_pct,
                ];
            });

        return Inertia::render('projects/index', [
            'projects' => $projects,
            'counts' => $counts,
            'categories' => Category::query()
                ->active()
                ->orderBy('sort_order')
                ->get()
                ->map(fn (Category $category): array => [
                    'slug' => $category->slug,
                    'name' => $locale === 'mk' ? $category->name_mk : $category->name_en,
                ])
                ->values(),
            'filters' => [
                'status' => $status,
                'q' => $search,
                'category' => $categorySlug,
            ],
        ]);
    }
}
