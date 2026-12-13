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
            ->through(fn (Project $project): array => ProjectCard::data($project));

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
