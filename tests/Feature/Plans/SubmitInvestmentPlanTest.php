<?php

namespace Tests\Feature\Plans;

use App\Actions\SubmitInvestmentPlan;
use App\Enums\PlanStatus;
use App\Models\Category;
use App\Models\InvestmentPlan;
use App\Models\PlanAllocation;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class SubmitInvestmentPlanTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @param  list<int|float|string>  $percents
     */
    private function planFor(User $investor, int|string $capital, array $percents): InvestmentPlan
    {
        $plan = InvestmentPlan::factory()->for($investor, 'investor')->create([
            'total_capital_eur' => $capital,
        ]);

        foreach ($percents as $percent) {
            PlanAllocation::factory()->for($plan, 'plan')->create(['percent' => $percent]);
        }

        return $plan;
    }

    private function submit(User $user, InvestmentPlan $plan): InvestmentPlan
    {
        return app(SubmitInvestmentPlan::class)->handle($user, $plan);
    }

    public function test_a_valid_plan_is_submitted_for_review(): void
    {
        $investor = User::factory()->create();
        // The example from the REM video: 200.000 € at 20 / 35 / 35 / 10.
        $plan = $this->planFor($investor, 200000, [20, 35, 35, 10]);

        $submitted = $this->submit($investor, $plan);

        $this->assertSame(PlanStatus::Submitted, $submitted->status);
        $this->assertNotNull($submitted->submitted_at);
    }

    public function test_decimal_shares_that_add_up_to_100_are_accepted(): void
    {
        $investor = User::factory()->create();
        $plan = $this->planFor($investor, 90000, ['33.33', '33.33', '33.34']);

        $this->assertSame(PlanStatus::Submitted, $this->submit($investor, $plan)->status);
    }

    public function test_totals_other_than_100_percent_are_rejected(): void
    {
        foreach ([[50, 50, 15], [40, 50]] as $percents) {
            $plan = $this->planFor(User::factory()->create(), 100000, $percents);

            try {
                $this->submit($plan->investor, $plan);
                $this->fail('A plan that is not exactly 100% was submitted.');
            } catch (ValidationException $e) {
                $this->assertArrayHasKey('allocations', $e->errors());
            }

            $this->assertSame(PlanStatus::Draft, $plan->fresh()?->status);
        }
    }

    public function test_a_plan_without_capital_is_rejected(): void
    {
        $investor = User::factory()->create();
        $plan = $this->planFor($investor, 0, [100]);

        $this->expectException(ValidationException::class);
        $this->submit($investor, $plan);
    }

    public function test_capital_above_the_supported_maximum_is_rejected(): void
    {
        $investor = User::factory()->create();
        $plan = $this->planFor($investor, 100_000_001, [100]);

        $this->expectException(ValidationException::class);
        // The message is translated (MK by default), so compare with its translation.
        $this->expectExceptionMessage(__('Enter a valid capital amount up to €100,000,000.'));
        $this->submit($investor, $plan);
    }

    public function test_a_plan_without_categories_is_rejected(): void
    {
        $investor = User::factory()->create();
        $plan = $this->planFor($investor, 100000, []);

        $this->expectException(ValidationException::class);
        $this->submit($investor, $plan);
    }

    public function test_a_plan_with_an_inactive_category_is_rejected(): void
    {
        $investor = User::factory()->create();
        $plan = $this->planFor($investor, 100000, [50]);
        PlanAllocation::factory()->for($plan, 'plan')->create([
            'category_id' => Category::factory()->inactive(),
            'percent' => 50,
        ]);

        $this->expectException(ValidationException::class);
        $this->submit($investor, $plan);
    }

    public function test_a_pending_account_cannot_submit_its_plan(): void
    {
        $investor = User::factory()->pending()->create();
        $plan = $this->planFor($investor, 100000, [100]);

        $this->expectException(AuthorizationException::class);
        $this->submit($investor, $plan);
    }

    public function test_nobody_can_submit_another_investors_plan(): void
    {
        $owner = User::factory()->create();
        $plan = $this->planFor($owner, 100000, [100]);

        $this->expectException(AuthorizationException::class);
        $this->submit(User::factory()->create(), $plan);
    }
}
