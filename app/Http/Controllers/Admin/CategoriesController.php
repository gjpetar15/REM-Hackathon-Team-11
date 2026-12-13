<?php

namespace App\Http\Controllers\Admin;

use App\Enums\CategoryIcon;
use App\Enums\FigureType;
use App\Models\Category;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CategoriesController
{
    public function index(): Response
    {
        Gate::authorize('viewAny', Category::class);

        $categories = Category::query()
            ->withCount('projects')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Category $category): array => [
                'id' => $category->id,
                'slug' => $category->slug,
                'icon' => $category->icon,
                'nameMk' => $category->name_mk,
                'nameEn' => $category->name_en,
                'historicalReturnPct' => $category->historical_return_pct === null ? null : (float) $category->historical_return_pct,
                'returnPeriodLabel' => $category->return_period_label,
                // The raw value: the list labels it ("Estimated", never "Simulated").
                'returnFigureType' => $category->return_figure_type->value,
                'sortOrder' => $category->sort_order,
                'isActive' => $category->is_active,
                'projectsCount' => $category->projects_count,
            ]);

        return Inertia::render('admin/categories/index', [
            'categories' => $categories,
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', Category::class);

        return Inertia::render('admin/categories/form', [
            'category' => null,
            'figureTypes' => $this->figureTypes(),
            'icons' => CategoryIcon::options(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('create', Category::class);

        Category::create($request->validate($this->rules()));

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The category was created.')]);

        return to_route('admin.categories.index');
    }

    public function edit(Category $category): Response
    {
        Gate::authorize('update', $category);

        return Inertia::render('admin/categories/form', [
            'category' => $this->formData($category),
            'figureTypes' => $this->figureTypes(),
            'icons' => CategoryIcon::options(),
        ]);
    }

    public function update(Request $request, Category $category): RedirectResponse
    {
        Gate::authorize('update', $category);

        $category->update($request->validate($this->rules($category)));

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The category was updated.')]);

        return to_route('admin.categories.index');
    }

    /**
     * @return array<string, list<mixed>>
     */
    private function rules(?Category $category = null): array
    {
        return [
            'slug' => ['required', 'string', 'max:255', Rule::unique('categories', 'slug')->ignore($category?->id)],
            'name_mk' => ['required', 'string', 'max:255'],
            'name_en' => ['required', 'string', 'max:255'],
            'description_mk' => ['nullable', 'string'],
            'description_en' => ['nullable', 'string'],
            'icon' => ['nullable', Rule::enum(CategoryIcon::class)],
            'historical_return_pct' => ['nullable', 'numeric', 'decimal:0,2', 'between:-9999.99,9999.99'],
            'return_period_label' => ['nullable', 'string', 'max:50'],
            'return_figure_type' => ['required', Rule::enum(FigureType::class)],
            'sort_order' => ['required', 'integer', 'between:0,65535'],
            'is_active' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function formData(Category $category): array
    {
        return [
            'id' => $category->id,
            'slug' => $category->slug,
            'name_mk' => $category->name_mk,
            'name_en' => $category->name_en,
            'description_mk' => $category->description_mk,
            'description_en' => $category->description_en,
            'icon' => $category->icon,
            'historical_return_pct' => $category->historical_return_pct,
            'return_period_label' => $category->return_period_label,
            'return_figure_type' => $category->return_figure_type->value,
            'sort_order' => $category->sort_order,
            'is_active' => $category->is_active,
        ];
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    private function figureTypes(): array
    {
        return array_map(
            fn (FigureType $type): array => ['value' => $type->value, 'label' => $type->label()],
            FigureType::cases(),
        );
    }
}
