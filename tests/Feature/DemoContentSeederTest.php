<?php

namespace Tests\Feature;

use App\Domain\Portfolio\InvestorBalance;
use App\Models\Allocation;
use App\Models\Category;
use App\Models\Payment;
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

        $this->assertDatabaseCount('categories', 6);
        $this->assertDatabaseCount('projects', 13);
        $this->assertDatabaseCount('project_updates', 8);
        // Seeding twice rebuilds the money instead of doubling it.
        $this->assertDatabaseCount('payments', 6);
        $this->assertDatabaseCount('allocations', 6);
        $this->assertDatabaseCount('users', 7);
        $this->assertSame(6, Project::where('status', 'active')->count());
        $this->assertSame(7, Project::where('status', 'completed')->count());

        $this->assertSame(1, User::where('role', 'admin')->count());
        $this->assertSame(3, User::where('role', 'investor')->where('account_status', 'approved')->count());
        // Invited, not accepted yet: no usable password, email not verified.
        $this->assertSame(2, User::where('account_status', 'pending')->whereNull('email_verified_at')->count());
        $this->assertDatabaseHas('users', [
            'email' => 'investor.rejected@rem-invest.test',
            'account_status' => 'deactivated',
        ]);

        $balance = fn (string $email) => InvestorBalance::for(User::where('email', $email)->firstOrFail())->toArray();

        $this->assertSame(['paidEur' => 150000.0, 'confirmedEur' => 0.0, 'pendingEur' => 0.0, 'unallocatedEur' => 150000.0], $balance('investor.empty@rem-invest.test'));
        $this->assertSame(['paidEur' => 100000.0, 'confirmedEur' => 0.0, 'pendingEur' => 70000.0, 'unallocatedEur' => 30000.0], $balance('investor.draft@rem-invest.test'));
        $this->assertSame(['paidEur' => 200000.0, 'confirmedEur' => 120000.0, 'pendingEur' => 30000.0, 'unallocatedEur' => 50000.0], $balance('investor.submitted@rem-invest.test'));

        $ana = User::where('email', 'investor.submitted@rem-invest.test')->firstOrFail();
        $this->assertSame(1, $ana->allocations()->where('status', 'declined')->whereNotNull('decline_reason')->count());
        $this->assertGreaterThan(0, $ana->notifications()->count());
        $this->assertSame(1, $ana->unreadNotifications()->count());

        $centralFlip = Project::where('slug', 'central-flip-01')->firstOrFail();
        $this->assertSame('29.40', $centralFlip->realized_return_pct);
        $this->assertSame('income_return', $centralFlip->stage->value);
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
            Category::class,
            Project::class,
            ProjectUpdate::class,
            Payment::class,
            Allocation::class,
        ] as $model) {
            $this->assertGreaterThan(0, $model::count());
        }

        $this->assertSame(0, Category::where('return_figure_type', '!=', 'simulated')->count());
        $this->assertSame(0, Project::where('figure_type', '!=', 'simulated')->count());

        foreach (Project::query()->distinct()->pluck('cover_image_path') as $path) {
            Storage::disk('public')->assertExists($path);
        }
    }
}
