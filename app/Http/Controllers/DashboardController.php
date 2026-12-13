<?php

namespace App\Http\Controllers;

use App\Domain\Portfolio\InvestorBalance;
use App\Domain\Portfolio\InvestorPortfolio;
use App\Domain\Portfolio\PortfolioCalculator;
use App\Enums\FigureType;
use App\Enums\ProjectStatus;
use App\Models\Project;
use App\Models\ProjectUpdate;
use App\Models\User;
use App\Support\ProjectCard;
use Illuminate\Container\Attributes\CurrentUser;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Investor home (brief §03, Dashboard): the signed-in investor's balance
 * (task 18: paid, confirmed, pending, unallocated), their money per
 * category, portfolio KPIs and recent activity at a glance.
 *
 * Balance and allocations come only from the signed-in user's own data;
 * project figures and updates are the published REM projects every
 * investor may see. All figures are computed here, so the page only
 * displays them.
 */
class DashboardController extends Controller
{
    private const RECENT_UPDATES = 5;

    private const ACTIVE_PROJECTS = 3;

    public function __invoke(#[CurrentUser] User $user): Response
    {
        // One query for the KPIs and the active project cards: every round
        // trip to the database costs ~0.2 s from the investor's side.
        $projects = Project::query()->published()->with('category')->orderBy('id')->get();

        $rows = [];
        foreach ($projects as $project) {
            $rows[] = [
                'status' => $project->status === ProjectStatus::Active ? 'active' : 'completed',
                'investedAmountEur' => $project->invested_amount_eur,
                'targetValueEur' => $project->target_value_eur,
            ];
        }
        $summary = PortfolioCalculator::projectsSummary($rows);

        return Inertia::render('dashboard', [
            'balance' => InvestorBalance::for($user)->toArray(),
            'portfolio' => InvestorPortfolio::for($user),
            'projects' => [
                'activeCount' => $summary['activeCount'],
                'completedCount' => $summary['completedCount'],
                'profitEur' => $summary['profitEur'],
                // Project profit is simulated by definition (docs/portfolio-calculations.md).
                'profitFigureType' => FigureType::Simulated->value,
            ],
            'activeProjects' => array_values($projects
                ->filter(fn (Project $project): bool => $project->status === ProjectStatus::Active)
                ->take(self::ACTIVE_PROJECTS)
                ->map(fn (Project $project): array => ProjectCard::data($project))
                ->all()),
            'recentUpdates' => $this->recentUpdates(),
        ]);
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function recentUpdates(): array
    {
        // The project name comes from a join, not a second query.
        return array_values(ProjectUpdate::query()
            ->published()
            ->join('projects', 'projects.id', '=', 'project_updates.project_id')
            ->where('projects.is_published', true)
            ->orderByDesc('project_updates.published_at')
            ->orderByDesc('project_updates.id')
            ->limit(self::RECENT_UPDATES)
            ->get(['project_updates.*', 'projects.name as project_name'])
            ->map(fn (ProjectUpdate $update): array => [
                'id' => $update->id,
                'projectName' => (string) $update->getAttribute('project_name'),
                'title' => $update->localized('title'),
                'body' => $update->localized('body'),
                'kind' => $update->kind->value,
                'publishedAt' => $update->published_at?->toIso8601String(),
            ])
            ->all());
    }
}
