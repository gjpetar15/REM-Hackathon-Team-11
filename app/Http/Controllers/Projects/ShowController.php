<?php

namespace App\Http\Controllers\Projects;

use App\Enums\ProjectStage;
use App\Enums\ProjectStatus;
use App\Enums\UpdateKind;
use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\ProjectUpdate;
use App\Support\ProjectCard;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

/**
 * Project detail (task 11, Figma 06): figures, REM Group lifecycle stage,
 * description and the published updates, newest first.
 */
class ShowController extends Controller
{
    public function __invoke(Request $request, string $slug): Response|HttpResponse
    {
        $project = Project::query()
            ->with([
                'category',
                'updates' => fn (HasMany $query) => $query
                    ->published()
                    ->orderByDesc('published_at')
                    ->orderByDesc('id'),
            ])
            ->where('slug', $slug)
            ->first();

        // Unknown and unpublished projects look the same to investors: 404,
        // so a URL never reveals that an unpublished project exists.
        if ($project === null || $request->user()?->cannot('view', $project)) {
            return Inertia::render('projects/not-found')
                ->toResponse($request)
                ->setStatusCode(404);
        }

        $completed = $project->status === ProjectStatus::Completed;

        return Inertia::render('projects/show', [
            'project' => [
                ...ProjectCard::data($project),
                'category_slug' => $project->category->slug,
                'figure_type' => $project->figure_type->value,
                'target_return_pct' => $project->target_return_pct,
                'realized_return_pct' => $completed ? $project->realized_return_pct : null,
                'stage' => $project->stage?->value,
                'outcome' => $completed ? $this->outcome($project) : null,
                'started_on' => $project->started_on?->toDateString(),
                'completed_on' => $completed ? $project->completed_on?->toDateString() : null,
                'description' => $this->description($project),
                'gallery_urls' => $project->galleryImageUrls(),
                'is_published' => $project->is_published,
            ],
            'updates' => $project->updates
                ->map(fn (ProjectUpdate $update): array => [
                    'id' => $update->id,
                    'kind' => $update->kind->value,
                    'title' => $update->localized('title'),
                    'body' => $update->localized('body'),
                    'published_at' => $update->published_at?->toIso8601String(),
                ])
                ->values(),
        ]);
    }

    /**
     * How a completed project ended. There is no outcome column: a published
     * "sold" update means sold; a property project that reached the last
     * REM Group stage pays income; anything else realised its return.
     *
     * @return 'sold'|'income_return'|'realized'
     */
    private function outcome(Project $project): string
    {
        if ($project->updates->contains(fn (ProjectUpdate $update): bool => $update->kind === UpdateKind::Sold)) {
            return 'sold';
        }

        return $project->stage === ProjectStage::IncomeReturn ? 'income_return' : 'realized';
    }

    /**
     * The description, falling back to the summary; nothing when the only
     * text is the project's own name (as in the demo data).
     */
    private function description(Project $project): ?string
    {
        $text = $project->localized('description') ?? $project->localized('summary');

        return $text === null || trim($text) === '' || trim($text) === $project->name ? null : $text;
    }
}
