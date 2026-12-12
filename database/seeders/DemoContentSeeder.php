<?php

namespace Database\Seeders;

use App\Models\InvestmentCategory;
use App\Models\InvestmentPlan;
use App\Models\InvestmentPlanAllocation;
use App\Models\Project;
use App\Models\ProjectUpdate;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class DemoContentSeeder extends Seeder
{
    private const FIGURE_TYPE = 'simulated';

    private const CATEGORIES = [
        ['slug' => 'rental-resale', 'name_mk' => 'Купување имоти за издавање и продажба', 'name_en' => 'Property acquisition for rental & resale', 'historical_return' => 18.4],
        ['slug' => 'renovation', 'name_mk' => 'Купување за реновирање', 'name_en' => 'Property acquisition for renovation', 'historical_return' => 28.6],
        ['slug' => 'equities', 'name_mk' => 'Акции', 'name_en' => 'Equities', 'historical_return' => 11.2],
        ['slug' => 'businesses', 'name_mk' => 'Бизниси', 'name_en' => 'Businesses', 'historical_return' => 22.1],
        ['slug' => 'construction', 'name_mk' => 'Градење', 'name_en' => 'Construction', 'historical_return' => 31.5],
        ['slug' => 'furnishing-rental', 'name_mk' => 'Опремување станови и издавање', 'name_en' => 'Apartment furnishing & rental', 'historical_return' => 24.8],
    ];

    private const PROJECTS = [
        ['slug' => 'diamond-residence-18', 'name' => 'Diamond Residence 18', 'category' => 'renovation', 'location' => 'Центар, Скопје', 'status' => 'active', 'invested_amount' => 185000, 'target_value' => 245000, 'target_return' => 32.4, 'progress' => 72, 'stage' => 'renovation_furnishing', 'image' => 'renovation.jpg'],
        ['slug' => 'grand-river-apartments', 'name' => 'Grand River Apartments', 'category' => 'rental-resale', 'location' => 'Карпош, Скопје', 'status' => 'active', 'invested_amount' => 240000, 'target_value' => 286000, 'target_return' => 19.2, 'progress' => 85, 'stage' => 'management_rental', 'image' => 'rental-resale.jpg'],
        ['slug' => 'sky-city-suites', 'name' => 'Sky City Suites', 'category' => 'furnishing-rental', 'location' => 'Аеродром, Скопје', 'status' => 'active', 'invested_amount' => 75000, 'target_value' => 94000, 'target_return' => 25.3, 'progress' => 58, 'stage' => 'renovation_furnishing', 'image' => 'furnishing.jpg'],
        ['slug' => 'urban-living-development', 'name' => 'Urban Living Development', 'category' => 'construction', 'location' => 'Кисела Вода, Скопје', 'status' => 'active', 'invested_amount' => 420000, 'target_value' => 570000, 'target_return' => 35.7, 'progress' => 36, 'stage' => null, 'image' => 'construction.jpg'],
        ['slug' => 'balkan-growth-portfolio', 'name' => 'Balkan Growth Portfolio', 'category' => 'equities', 'location' => 'Regional market', 'status' => 'active', 'invested_amount' => 120000, 'target_value' => 135000, 'target_return' => 12.5, 'progress' => 64, 'stage' => null, 'image' => 'equities.jpg'],
        ['slug' => 'hospitality-growth', 'name' => 'Hospitality Growth', 'category' => 'businesses', 'location' => 'Скопје', 'status' => 'active', 'invested_amount' => 160000, 'target_value' => 205000, 'target_return' => 28.1, 'progress' => 45, 'stage' => null, 'image' => 'businesses.jpg'],
        ['slug' => 'central-flip-01', 'name' => 'Central Flip 01', 'category' => 'renovation', 'location' => 'Центар, Скопје', 'status' => 'completed', 'outcome' => 'sold', 'invested_amount' => 150000, 'target_value' => 194100, 'target_return' => 29.4, 'realized_return' => 29.4, 'stage' => 'income_return', 'image' => 'renovation.jpg'],
        ['slug' => 'old-bazaar-residence', 'name' => 'Old Bazaar Residence', 'category' => 'rental-resale', 'location' => 'Чаршија, Скопје', 'status' => 'completed', 'outcome' => 'income_return', 'invested_amount' => 86000, 'target_value' => 103200, 'target_return' => 20, 'realized_return' => 20, 'stage' => 'income_return', 'image' => 'rental-resale.jpg'],
        ['slug' => 'vardar-heights', 'name' => 'Vardar Heights', 'category' => 'rental-resale', 'location' => 'Капиштец, Скопје', 'status' => 'completed', 'outcome' => 'income_return', 'invested_amount' => 210000, 'target_value' => 275100, 'target_return' => 31, 'realized_return' => 31, 'stage' => 'income_return', 'image' => 'rental-resale.jpg'],
        ['slug' => 'lakeview-apartment-07', 'name' => 'Lakeview Apartment 07', 'category' => 'furnishing-rental', 'location' => 'Охрид', 'status' => 'completed', 'outcome' => 'income_return', 'invested_amount' => 65000, 'target_value' => 80600, 'target_return' => 24, 'realized_return' => 24, 'stage' => 'income_return', 'image' => 'furnishing.jpg'],
        ['slug' => 'city-center-revival', 'name' => 'City Center Revival', 'category' => 'renovation', 'location' => 'Центар, Скопје', 'status' => 'completed', 'outcome' => 'sold', 'invested_amount' => 98000, 'target_value' => 126420, 'target_return' => 29, 'realized_return' => 29, 'stage' => 'income_return', 'image' => 'renovation.jpg'],
        ['slug' => 'balkan-value-portfolio', 'name' => 'Balkan Value Portfolio', 'category' => 'equities', 'location' => 'Regional market', 'status' => 'completed', 'outcome' => 'realized', 'invested_amount' => 100000, 'target_value' => 122000, 'target_return' => 22, 'realized_return' => 22, 'stage' => null, 'image' => 'equities.jpg'],
        ['slug' => 'skopje-hospitality-portfolio', 'name' => 'Skopje Hospitality Portfolio', 'category' => 'businesses', 'location' => 'Скопје', 'status' => 'completed', 'outcome' => 'realized', 'invested_amount' => 110000, 'target_value' => 130900, 'target_return' => 19, 'realized_return' => 19, 'stage' => null, 'image' => 'businesses.jpg'],
    ];

    public function run(): void
    {
        $imageDisk = config('filesystems.default') === 's3' ? 's3' : 'public';
        $imagePaths = $this->uploadProjectImages($imageDisk);

        DB::transaction(function () use ($imageDisk, $imagePaths): void {
            $categories = [];

            foreach (self::CATEGORIES as $index => $category) {
                $categories[$category['slug']] = InvestmentCategory::updateOrCreate(
                    ['slug' => $category['slug']],
                    [
                        'name_mk' => $category['name_mk'],
                        'name_en' => $category['name_en'],
                        'historical_return' => $category['historical_return'],
                        'figure_type' => self::FIGURE_TYPE,
                        'sort_order' => $index + 1,
                    ],
                );
            }

            $projects = [];

            foreach (self::PROJECTS as $project) {
                $slug = $project['slug'];
                $category = $project['category'];
                $image = $project['image'];
                unset($project['category'], $project['image']);

                $projects[$slug] = Project::updateOrCreate(
                    ['slug' => $slug],
                    [
                        ...$project,
                        'investment_category_id' => $categories[$category]->id,
                        'image_path' => $imagePaths[$image],
                        'image_disk' => $imageDisk,
                        'figure_type' => self::FIGURE_TYPE,
                    ],
                );
            }

            $users = $this->seedUsers();
            $this->seedPlans($users, $categories);
            $this->seedProjectUpdates($projects);
        });
    }

    /**
     * @return array<string, string>
     */
    private function uploadProjectImages(string $disk): array
    {
        if ($disk === 's3' && config('filesystems.disks.s3.bucket') !== 'project-images') {
            throw new RuntimeException('The S3 disk must target the project-images bucket for demo photos.');
        }

        $assets = [
            'rental-resale.jpg',
            'renovation.jpg',
            'furnishing.jpg',
            'construction.jpg',
            'equities.jpg',
            'businesses.jpg',
        ];
        $paths = [];

        foreach ($assets as $asset) {
            $source = database_path('seeders/assets/'.$asset);

            if (! File::isFile($source)) {
                throw new RuntimeException("Demo project image is missing: {$source}");
            }

            $path = 'demo-project-images/'.$asset;
            $uploaded = Storage::disk($disk)->put($path, File::get($source), 'public');

            if (! $uploaded) {
                throw new RuntimeException("Unable to upload demo project image: {$path}");
            }

            $paths[$asset] = $path;
        }

        return $paths;
    }

    /**
     * @return array<string, User>
     */
    private function seedUsers(): array
    {
        $password = 'Demo-Only-2026!';
        $users = [
            'admin@rem-invest.test' => [
                'name' => 'REM Demo Admin',
                'role' => 'admin',
                'approval_status' => 'approved',
            ],
            'investor.empty@rem-invest.test' => [
                'name' => 'Elena Petrova',
                'role' => 'investor',
                'approval_status' => 'approved',
            ],
            'investor.draft@rem-invest.test' => [
                'name' => 'Marko Stojanov',
                'role' => 'investor',
                'approval_status' => 'approved',
            ],
            'investor.submitted@rem-invest.test' => [
                'name' => 'Ana Dimitrova',
                'role' => 'investor',
                'approval_status' => 'approved',
            ],
            'investor.pending.one@rem-invest.test' => [
                'name' => 'Demo Pending One',
                'role' => 'investor',
                'approval_status' => 'pending',
            ],
            'investor.pending.two@rem-invest.test' => [
                'name' => 'Demo Pending Two',
                'role' => 'investor',
                'approval_status' => 'pending',
            ],
            'investor.rejected@rem-invest.test' => [
                'name' => 'Demo Rejected Investor',
                'role' => 'investor',
                'approval_status' => 'rejected',
                'status_note' => 'This demo application was declined because the submitted profile could not be verified.',
            ],
        ];
        $result = [];

        foreach ($users as $email => $attributes) {
            $status = $attributes['approval_status'];
            $result[$email] = User::updateOrCreate(
                ['email' => $email],
                [
                    ...$attributes,
                    'email_verified_at' => now(),
                    'approved_at' => $status === 'approved' ? now() : null,
                    'status_note' => $attributes['status_note'] ?? null,
                    'password' => $password,
                ],
            );
        }

        return $result;
    }

    /**
     * @param  array<string, User>  $users
     * @param  array<string, InvestmentCategory>  $categories
     */
    private function seedPlans(array $users, array $categories): void
    {
        $draft = InvestmentPlan::updateOrCreate(
            ['user_id' => $users['investor.draft@rem-invest.test']->id],
            [
                'status' => 'draft',
                'amount' => 100000,
                'weighted_return' => null,
                'submitted_at' => null,
                'figure_type' => self::FIGURE_TYPE,
            ],
        );
        $this->syncAllocations($draft, $categories, [
            ['category' => 'rental-resale', 'percentage' => 40],
            ['category' => 'renovation', 'percentage' => 60],
        ]);

        $submitted = InvestmentPlan::updateOrCreate(
            ['user_id' => $users['investor.submitted@rem-invest.test']->id],
            [
                'status' => 'submitted',
                'amount' => 200000,
                'weighted_return' => 27.2,
                'submitted_at' => now()->subDays(2),
                'figure_type' => self::FIGURE_TYPE,
            ],
        );
        $this->syncAllocations($submitted, $categories, [
            ['category' => 'rental-resale', 'percentage' => 20],
            ['category' => 'renovation', 'percentage' => 35],
            ['category' => 'construction', 'percentage' => 35],
            ['category' => 'furnishing-rental', 'percentage' => 10],
        ]);
    }

    /**
     * @param  array<string, InvestmentCategory>  $categories
     * @param  list<array{category: string, percentage: int}>  $allocations
     */
    private function syncAllocations(InvestmentPlan $plan, array $categories, array $allocations): void
    {
        $plan->allocations()->delete();

        foreach ($allocations as $allocation) {
            $category = $categories[$allocation['category']];

            InvestmentPlanAllocation::create([
                'investment_plan_id' => $plan->id,
                'investment_category_id' => $category->id,
                'allocation_percentage' => $allocation['percentage'],
                'amount' => $plan->amount * $allocation['percentage'] / 100,
                'historical_return' => $category->historical_return,
                'figure_type' => self::FIGURE_TYPE,
            ]);
        }
    }

    /**
     * @param  array<string, Project>  $projects
     */
    private function seedProjectUpdates(array $projects): void
    {
        $updates = [
            ['project' => 'central-flip-01', 'message' => 'Central Flip 01 — sold, realized return +29.4%.', 'days_ago' => 1],
            ['project' => 'diamond-residence-18', 'message' => 'Diamond Residence 18 — renovation reached 72%.', 'days_ago' => 1],
            ['project' => 'grand-river-apartments', 'message' => 'Grand River Apartments — occupancy reached 85%.', 'days_ago' => 2],
            ['project' => 'sky-city-suites', 'message' => 'Sky City Suites — furnishing and fit-out reached 58%.', 'days_ago' => 3],
            ['project' => 'urban-living-development', 'message' => 'Urban Living Development — construction reached 36%.', 'days_ago' => 4],
            ['project' => 'balkan-growth-portfolio', 'message' => 'Balkan Growth Portfolio — quarterly review completed at +12.5%.', 'days_ago' => 5],
            ['project' => 'hospitality-growth', 'message' => 'Hospitality Growth — operating milestones reached 45%.', 'days_ago' => 6],
            ['project' => 'old-bazaar-residence', 'message' => 'Old Bazaar Residence — income-return stage completed.', 'days_ago' => 7],
        ];

        foreach ($updates as $update) {
            ProjectUpdate::updateOrCreate(
                [
                    'project_id' => $projects[$update['project']]->id,
                    'message' => $update['message'],
                ],
                [
                    'occurred_at' => now()->subDays($update['days_ago']),
                    'figure_type' => self::FIGURE_TYPE,
                ],
            );
        }
    }
}
