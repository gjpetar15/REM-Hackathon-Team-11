<?php

namespace Tests\Feature\Analytics;

use App\Models\Allocation;
use App\Models\Category;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AnalyticsOverviewTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();
    }

    public function test_it_shows_active_category_returns_and_the_same_weighted_return_as_the_dashboard(): void
    {
        $investor = User::factory()->create();
        $first = Category::factory()->create([
            'name_mk' => 'Renovation',
            'name_en' => 'Renovation',
            'historical_return_pct' => 10,
            'sort_order' => 1,
        ]);
        $second = Category::factory()->create([
            'name_mk' => 'Rental',
            'name_en' => 'Rental',
            'historical_return_pct' => 30,
            'sort_order' => 2,
        ]);
        Category::factory()->create([
            'name_en' => 'Equities',
            'historical_return_pct' => 20,
            'sort_order' => 3,
        ]);
        Category::factory()->inactive()->create(['historical_return_pct' => 99]);

        // 25% of the allocated money in the first category, 75% in the second.
        $inFirst = Allocation::factory()->for($investor, 'investor')
            ->for(Project::factory()->for($first))->confirmed()->create(['amount_eur' => 25000]);
        $inSecond = Allocation::factory()->for($investor, 'investor')
            ->for(Project::factory()->for($second))->create(['amount_eur' => 75000]);
        // Declined money does not count.
        Allocation::factory()->for($investor, 'investor')
            ->for(Project::factory()->for($second))->declined()->create(['amount_eur' => 500000]);

        $this->actingAs($investor)
            ->get(route('analytics.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('analytics/index')
                ->has('categories', 3)
                ->where('categories.0.name', 'Renovation')
                ->where('categories.0.historicalReturnPct', 10)
                ->where('categories.0.figureType', 'simulated')
                ->where('categories.0.selected', true)
                ->where('categories.1.selected', true)
                ->where('categories.2.selected', false)
                ->where('portfolio.weightedReturnPct', 25)
                ->where('portfolio.returnFigureType', 'simulated')
            );

        $this->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('portfolio.weightedReturnPct', 25)
            );

        $inFirst->forceFill(['amount_eur' => 75000])->save();
        $inSecond->forceFill(['amount_eur' => 25000])->save();

        $this->get(route('analytics.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('portfolio.weightedReturnPct', 15)
            );

        $this->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('portfolio.weightedReturnPct', 15)
            );
    }

    public function test_it_returns_active_categories_and_no_portfolio_for_a_new_investor(): void
    {
        Category::factory()->create(['historical_return_pct' => 12]);
        Category::factory()->inactive()->create(['historical_return_pct' => 99]);

        $this->actingAs(User::factory()->create())
            ->get(route('analytics.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('analytics/index')
                ->has('categories', 1)
                ->where('portfolio', null)
            );
    }
}
