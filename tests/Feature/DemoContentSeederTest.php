<?php

namespace Tests\Feature;

use App\Models\InvestmentCategory;
use App\Models\InvestmentPlan;
use App\Models\InvestmentPlanAllocation;
use App\Models\Project;
use App\Models\ProjectUpdate;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DemoContentSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_seeder_populates_complete_simulated_dataset(): void
    {
        Storage::fake('public');
        config(['filesystems.default' => 'local']);

        $this->seed();
        $this->seed();

        $this->assertDatabaseCount('investment_categories', 6);
        $this->assertDatabaseCount('projects', 13);
        $this->assertDatabaseCount('project_updates', 8);
        $this->assertDatabaseCount('investment_plans', 2);
        $this->assertDatabaseCount('users', 7);
        $this->assertSame(6, Project::where('status', 'active')->count());
        $this->assertSame(7, Project::where('status', 'completed')->count());

        $this->assertSame(1, User::where('role', 'admin')->count());
        $this->assertSame(3, User::where('role', 'investor')->where('approval_status', 'approved')->count());
        $this->assertSame(2, User::where('approval_status', 'pending')->count());
        $this->assertSame(1, User::where('approval_status', 'rejected')->whereNotNull('status_note')->count());
        $this->assertDatabaseHas('users', [
            'email' => 'investor.rejected@rem-invest.test',
            'approval_status' => 'rejected',
        ]);

        $this->assertDatabaseMissing('investment_plans', [
            'user_id' => User::where('email', 'investor.empty@rem-invest.test')->value('id'),
        ]);
        $this->assertDatabaseHas('investment_plans', [
            'user_id' => User::where('email', 'investor.draft@rem-invest.test')->value('id'),
            'status' => 'draft',
        ]);

        $submitted = InvestmentPlan::where('status', 'submitted')->with('allocations.category')->firstOrFail();
        $this->assertSame('200000.00', $submitted->amount);
        $this->assertSame('27.20', $submitted->weighted_return);
        $this->assertSame(100.0, (float) $submitted->allocations->sum('allocation_percentage'));
        $this->assertEqualsCanonicalizing(
            [
                'rental-resale' => ['20.00', '40000.00'],
                'renovation' => ['35.00', '70000.00'],
                'construction' => ['35.00', '70000.00'],
                'furnishing-rental' => ['10.00', '20000.00'],
            ],
            $submitted->allocations->mapWithKeys(fn (InvestmentPlanAllocation $allocation) => [
                $allocation->category->slug => [
                    $allocation->allocation_percentage,
                    $allocation->amount,
                ],
            ])->all(),
        );

        $centralFlip = Project::where('slug', 'central-flip-01')->firstOrFail();
        $this->assertSame('sold', $centralFlip->outcome);
        $this->assertSame('29.40', $centralFlip->realized_return);
        $this->assertSame('income_return', $centralFlip->stage);
        $this->assertDatabaseHas('projects', [
            'slug' => 'diamond-residence-18',
            'stage' => 'renovation_furnishing',
        ]);
        $this->assertDatabaseHas('projects', [
            'slug' => 'grand-river-apartments',
            'stage' => 'management_rental',
        ]);
        $this->assertDatabaseHas('projects', [
            'slug' => 'urban-living-development',
            'stage' => null,
        ]);

        foreach ([
            InvestmentCategory::class,
            Project::class,
            ProjectUpdate::class,
            InvestmentPlan::class,
            InvestmentPlanAllocation::class,
        ] as $model) {
            $this->assertSame(0, $model::where('figure_type', '!=', 'simulated')->count());
            $this->assertGreaterThan(0, $model::count());
        }

        foreach (Project::query()->distinct()->pluck('image_path') as $path) {
            Storage::disk('public')->assertExists($path);
        }
    }
}
