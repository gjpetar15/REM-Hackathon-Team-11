<?php

namespace App\Support;

use App\Enums\FigureType;
use App\Enums\ProjectStage;
use App\Enums\ProjectStatus;
use App\Models\Project;

/**
 * The data behind the shared project card (Figma "Project card",
 * resources/js/components/projects/project-card.tsx), used by the project
 * browser and the dashboard. Load the project's category first.
 */
final class ProjectCard
{
    /**
     * @return array<string, mixed>
     */
    public static function data(Project $project): array
    {
        $category = $project->category;
        $completed = $project->status === ProjectStatus::Completed;

        return [
            'slug' => $project->slug,
            'name' => $project->name,
            'location' => $project->location,
            'category' => $category->localized('name'),
            'cover_image_url' => $project->coverImageUrl(),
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
    }
}
