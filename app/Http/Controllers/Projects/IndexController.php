<?php

namespace App\Http\Controllers\Projects;

use App\Enums\ProjectStatus;
use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Project;
use App\Support\ProjectCard;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class IndexController extends Controller
{
    public function __invoke(Request $request): Response
    {
        // Every category in one query: the filter chips, the check of the
        // ?category= slug and each card's category come from this list, so
        // there is no exists() query and no eager load (each query is a
        // round trip to the remote database).
        $categories = Category::query()->orderBy('sort_order')->orderBy('id')->get()->keyBy('id');
        $active = $categories->filter(fn (Category $category): bool => $category->is_active);

        $filters = $request->validate([
            'status' => ['nullable', Rule::in(['active', 'completed'])],
            'q' => ['nullable', 'string', 'max:100'],
            'category' => ['nullable', Rule::in($active->pluck('slug')->all())],
        ]);
        $status = $filters['status'] ?? ProjectStatus::Active->value;
        $search = trim($filters['q'] ?? '');
        $categorySlug = $filters['category'] ?? '';
        $categoryId = $categorySlug === '' ? null : $active->firstWhere('slug', $categorySlug)?->id;

        $query = Project::query()
            ->published()
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $query->whereLike('name', "%{$search}%")
                        ->orWhereLike('location', "%{$search}%");
                });
            })
            ->when($categoryId !== null, fn (Builder $query) => $query->where('category_id', $categoryId));

        // One grouped count for both tabs; the paginator reuses it as its
        // total instead of counting again (each query is a round trip).
        $totals = (clone $query)
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');
        $counts = [
            ProjectStatus::Active->value => (int) ($totals[ProjectStatus::Active->value] ?? 0),
            ProjectStatus::Completed->value => (int) ($totals[ProjectStatus::Completed->value] ?? 0),
        ];

        $locale = app()->getLocale();
        $projects = (clone $query)
            ->where('status', $status)
            ->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->paginate(4, ['*'], 'page', null, $counts[$status])
            ->withQueryString()
            ->through(function (Project $project) use ($categories): array {
                $project->setRelation('category', $categories->get($project->category_id));

                return ProjectCard::data($project);
            });

        return Inertia::render('projects/index', [
            'projects' => $projects,
            'counts' => $counts,
            'categories' => $active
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
