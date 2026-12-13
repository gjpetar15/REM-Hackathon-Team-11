<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UpdateKind;
use App\Models\Project;
use App\Models\ProjectUpdate;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProjectUpdatesController
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', ProjectUpdate::class);

        $filters = $request->validate([
            'project_id' => ['nullable', 'integer', 'exists:projects,id'],
            'search' => ['nullable', 'string', 'max:100'],
        ]);
        $search = trim($filters['search'] ?? '');

        $updates = ProjectUpdate::query()
            ->with('project')
            ->when(isset($filters['project_id']), fn ($query) => $query->where('project_id', $filters['project_id']))
            ->when($search !== '', fn ($query) => $query->where(function ($query) use ($search): void {
                $query->whereLike('title_mk', "%{$search}%")
                    ->orWhereLike('title_en', "%{$search}%");
            }))
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (ProjectUpdate $update): array => [
                'id' => $update->id,
                'projectId' => $update->project_id,
                'projectName' => $update->project->name,
                'titleMk' => $update->title_mk,
                'titleEn' => $update->title_en,
                'kind' => $update->kind->value,
                'publishedAt' => $update->published_at?->toIso8601String(),
            ]);

        return Inertia::render('admin/updates/index', [
            'updates' => $updates,
            'projects' => $this->projects(),
            'filters' => [
                'projectId' => (string) ($filters['project_id'] ?? ''),
                'search' => $search,
            ],
        ]);
    }

    /**
     * The form for a new update: the admin chooses its project there. The list's
     * project filter (?project_id=) comes pre-selected.
     */
    public function create(Request $request): Response
    {
        Gate::authorize('create', ProjectUpdate::class);

        $projectId = $request->integer('project_id');
        $projects = $this->projects();
        $preselected = collect($projects)->firstWhere('id', $projectId);

        return Inertia::render('admin/updates/form', [
            'project' => $preselected,
            'projects' => $projects,
            'update' => null,
            'kinds' => $this->kinds(),
        ]);
    }

    public function store(Request $request, Project $project, #[CurrentUser] User $admin): RedirectResponse
    {
        Gate::authorize('create', ProjectUpdate::class);
        $update = $project->updates()->make($request->validate($this->rules()));
        $update->created_by = $admin->id;
        $update->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The project update was created.')]);

        return to_route('admin.updates.index', ['project_id' => $project->id]);
    }

    public function edit(Project $project, ProjectUpdate $update): Response
    {
        Gate::authorize('update', $update);

        return Inertia::render('admin/updates/form', [
            'project' => ['id' => $project->id, 'name' => $project->name],
            'projects' => [],
            'update' => [
                'id' => $update->id,
                'title_mk' => $update->title_mk,
                'title_en' => $update->title_en,
                'body_mk' => $update->body_mk,
                'body_en' => $update->body_en,
                'kind' => $update->kind->value,
                'published_at' => $update->published_at?->format('Y-m-d\TH:i'),
            ],
            'kinds' => $this->kinds(),
        ]);
    }

    public function update(Request $request, Project $project, ProjectUpdate $update): RedirectResponse
    {
        Gate::authorize('update', $update);
        $update->update($request->validate($this->rules()));

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The project update was updated.')]);

        return to_route('admin.updates.index', ['project_id' => $project->id]);
    }

    public function destroy(Project $project, ProjectUpdate $update): RedirectResponse
    {
        Gate::authorize('delete', $update);
        $update->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The project update was deleted.')]);

        return to_route('admin.updates.index', ['project_id' => $project->id]);
    }

    /**
     * @return array<string, list<mixed>>
     */
    private function rules(): array
    {
        return [
            'title_mk' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'body_mk' => ['nullable', 'string'],
            'body_en' => ['nullable', 'string'],
            'kind' => ['required', Rule::enum(UpdateKind::class)],
            'published_at' => ['nullable', 'date'],
        ];
    }

    /**
     * @return list<array{id: int, name: string}>
     */
    private function projects(): array
    {
        return array_values(Project::query()
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (Project $project): array => ['id' => $project->id, 'name' => $project->name])
            ->all());
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    private function kinds(): array
    {
        return array_map(
            fn (UpdateKind $kind): array => ['value' => $kind->value, 'label' => __(ucfirst($kind->value))],
            UpdateKind::cases(),
        );
    }
}
