<?php

namespace App\Models;

use App\Enums\UpdateKind;
use App\Models\Concerns\Auditable;
use App\Models\Concerns\HasLocalizedColumns;
use Database\Factories\ProjectUpdateFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * News about a project; feeds "Recent activity" and the project timeline.
 * created_by is not fillable: controllers set it from the signed-in admin.
 *
 * @property int $id
 * @property int $project_id
 * @property string $title_mk
 * @property string|null $title_en
 * @property string|null $body_mk
 * @property string|null $body_en
 * @property UpdateKind $kind
 * @property Carbon|null $published_at
 * @property int|null $created_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['title_mk', 'title_en', 'body_mk', 'body_en', 'kind', 'published_at'])]
class ProjectUpdate extends Model
{
    /** @use HasFactory<ProjectUpdateFactory> */
    use Auditable, HasFactory, HasLocalizedColumns;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'kind' => UpdateKind::class,
            'published_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Project, $this>
     */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function isPublished(): bool
    {
        return $this->published_at !== null && $this->published_at->isPast();
    }

    /**
     * @param  Builder<ProjectUpdate>  $query
     */
    public function scopePublished(Builder $query): void
    {
        $query->whereNotNull('published_at')->where('published_at', '<=', now());
    }
}
