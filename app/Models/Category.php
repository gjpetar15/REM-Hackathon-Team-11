<?php

namespace App\Models;

use App\Enums\FigureType;
use App\Models\Concerns\Auditable;
use App\Models\Concerns\HasLocalizedColumns;
use Database\Factories\CategoryFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * An investment category (e.g. "Property acquisition for renovation").
 *
 * @property int $id
 * @property string $slug
 * @property string $name_mk
 * @property string $name_en
 * @property string|null $description_mk
 * @property string|null $description_en
 * @property string|null $icon
 * @property string|null $historical_return_pct
 * @property string|null $return_period_label
 * @property FigureType $return_figure_type
 * @property int $sort_order
 * @property bool $is_active
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'slug',
    'name_mk',
    'name_en',
    'description_mk',
    'description_en',
    'icon',
    'historical_return_pct',
    'return_period_label',
    'return_figure_type',
    'sort_order',
    'is_active',
])]
class Category extends Model
{
    /** @use HasFactory<CategoryFactory> */
    use Auditable, HasFactory, HasLocalizedColumns;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'historical_return_pct' => 'decimal:2',
            'return_figure_type' => FigureType::class,
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return HasMany<Project, $this>
     */
    public function projects(): HasMany
    {
        return $this->hasMany(Project::class);
    }

    /**
     * @param  Builder<Category>  $query
     */
    public function scopeActive(Builder $query): void
    {
        $query->where('is_active', true);
    }
}
