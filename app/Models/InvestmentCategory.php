<?php

namespace App\Models;

use Database\Factories\InvestmentCategoryFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['slug', 'name_mk', 'name_en', 'historical_return', 'figure_type', 'sort_order'])]
class InvestmentCategory extends Model
{
    /** @use HasFactory<InvestmentCategoryFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'historical_return' => 'decimal:2',
            'sort_order' => 'integer',
        ];
    }

    /** @return HasMany<Project, $this> */
    public function projects(): HasMany
    {
        return $this->hasMany(Project::class);
    }

    /** @return HasMany<InvestmentPlanAllocation, $this> */
    public function planAllocations(): HasMany
    {
        return $this->hasMany(InvestmentPlanAllocation::class);
    }
}
