<?php

namespace App\Models;

use App\Enums\FigureType;
use App\Enums\ProjectStage;
use App\Enums\ProjectStatus;
use App\Models\Concerns\Auditable;
use App\Models\Concerns\HasLocalizedColumns;
use Database\Factories\ProjectFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * A REM project investors can follow. Only published projects are visible
 * to investors.
 *
 * @property int $id
 * @property string $slug
 * @property string $name
 * @property int $category_id
 * @property string|null $location
 * @property string|null $summary_mk
 * @property string|null $summary_en
 * @property string|null $description_mk
 * @property string|null $description_en
 * @property string|null $cover_image_path
 * @property list<string>|null $gallery_paths
 * @property ProjectStatus $status
 * @property string $invested_amount_eur
 * @property string|null $target_value_eur
 * @property string|null $target_return_pct
 * @property string|null $realized_return_pct
 * @property int $progress_pct
 * @property ProjectStage|null $stage
 * @property FigureType $figure_type
 * @property Carbon|null $started_on
 * @property Carbon|null $completed_on
 * @property bool $is_published
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'slug',
    'name',
    'category_id',
    'location',
    'summary_mk',
    'summary_en',
    'description_mk',
    'description_en',
    'cover_image_path',
    'gallery_paths',
    'status',
    'invested_amount_eur',
    'target_value_eur',
    'target_return_pct',
    'realized_return_pct',
    'progress_pct',
    'stage',
    'figure_type',
    'started_on',
    'completed_on',
    'is_published',
])]
class Project extends Model
{
    /** @use HasFactory<ProjectFactory> */
    use Auditable, HasFactory, HasLocalizedColumns;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'gallery_paths' => 'array',
            'status' => ProjectStatus::class,
            'invested_amount_eur' => 'decimal:2',
            'target_value_eur' => 'decimal:2',
            'target_return_pct' => 'decimal:2',
            'realized_return_pct' => 'decimal:2',
            'progress_pct' => 'integer',
            'stage' => ProjectStage::class,
            'figure_type' => FigureType::class,
            'started_on' => 'date',
            'completed_on' => 'date',
            'is_published' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Category, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * @return HasMany<ProjectUpdate, $this>
     */
    public function updates(): HasMany
    {
        return $this->hasMany(ProjectUpdate::class);
    }

    /**
     * @param  Builder<Project>  $query
     */
    public function scopePublished(Builder $query): void
    {
        $query->where('is_published', true);
    }
}
