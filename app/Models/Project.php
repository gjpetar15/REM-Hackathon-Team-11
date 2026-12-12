<?php

namespace App\Models;

use Database\Factories\ProjectFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'investment_category_id', 'slug', 'name', 'location', 'status', 'outcome',
    'invested_amount', 'target_value', 'target_return', 'realized_return',
    'progress', 'stage', 'image_path', 'image_disk', 'figure_type',
])]
class Project extends Model
{
    /** @use HasFactory<ProjectFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'invested_amount' => 'decimal:2',
            'target_value' => 'decimal:2',
            'target_return' => 'decimal:2',
            'realized_return' => 'decimal:2',
            'progress' => 'integer',
        ];
    }

    /** @return BelongsTo<InvestmentCategory, $this> */
    public function category(): BelongsTo
    {
        return $this->belongsTo(InvestmentCategory::class, 'investment_category_id');
    }

    /** @return HasMany<ProjectUpdate, $this> */
    public function updates(): HasMany
    {
        return $this->hasMany(ProjectUpdate::class);
    }
}
