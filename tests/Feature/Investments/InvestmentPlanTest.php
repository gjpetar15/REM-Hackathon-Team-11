<?php

namespace Tests\Feature\Investments;

use App\Enums\AuditAction;
use App\Enums\PlanStatus;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\InvestmentPlan;
use App\Models\PlanAllocation;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class InvestmentPlanTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @param  array<int, int|float>  $shares  category id => percent
     * @return array{total_capital_eur: int, allocations: list<array{category_id: int, percent: int|float}>}
     */
    private function payload(int $capital, array $shares): array
    {
        $allocations = [];
        foreach ($shares as $categoryId => $percent) {
            $allocations[] = ['category_id' => $categoryId, 'percent' => $percent];
        }

        return ['total_capital_eur' => $capital, 'allocations' => $allocations];
    }

    /**
     * @return list<int>
     */
    private function categories(int $count = 4): array
    {
        return Category::factory()->count($count)->create()->modelKeys();
    }

    public function test_an_investor_without_a_plan_gets_the_active_categories_and_an_empty_plan(): void
    {
        $active = Category::factory()->create(['sort_order' => 2]);
        $first = Category::factory()->create(['sort_order' => 1]);
        Category::factory()->inactive()->create();

        $this->actingAs(User::factory()->create())
            ->get(route('investments.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('investments/index')
                ->where('plan', null)
                ->where('canEdit', true)
                ->has('categories', 2)
                ->where('categories.0.id', $first->id)
                ->where('categories.1.id', $active->id)
                ->has('categories.0', fn (Assert $category) => $category
                    ->hasAll(['id', 'slug', 'name', 'description', 'icon', 'historicalReturnPct', 'returnPeriodLabel', 'returnFigureType'])));
    }

    public function test_the_saved_plan_is_shown_again_without_the_admins_internal_note(): void
    {
        $investor = User::factory()->create();
        $plan = InvestmentPlan::factory()->submitted()->for($investor, 'investor')->create(['total_capital_eur' => 200000]);
        $plan->forceFill(['admin_note' => 'Internal: call next week'])->save();
        PlanAllocation::factory()->for($plan, 'plan')->create(['percent' => 100]);

        $this->actingAs($investor)
            ->get(route('investments.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('plan.status', 'submitted')
                ->where('plan.totalCapitalEur', 200000)
                ->where('plan.allocations.0.percent', 100)
                ->missing('plan.adminNote')
                ->missing('plan.admin_note'));
    }

    public function test_a_draft_can_be_saved_at_any_total(): void
    {
        [$a, $b] = $this->categories();
        $investor = User::factory()->create();

        $this->actingAs($investor)
            ->put(route('investments.update'), $this->payload(150000, [$a => 70, $b => 45]))
            ->assertRedirect(route('investments.index'))
            ->assertSessionHasNoErrors();

        $plan = $investor->investmentPlan()->with('allocations')->sole();
        $this->assertSame(PlanStatus::Draft, $plan->status);
        $this->assertSame('150000.00', $plan->total_capital_eur);
        $this->assertEqualsCanonicalizing([70.0, 45.0], $plan->allocations->map(fn ($row) => (float) $row->percent)->all());
    }

    public function test_unticked_categories_are_removed_from_the_plan(): void
    {
        [$a, $b, $c] = $this->categories();
        $investor = User::factory()->create();
        $this->actingAs($investor)->put(route('investments.update'), $this->payload(100000, [$a => 50, $b => 30, $c => 20]));

        $this->put(route('investments.update'), $this->payload(100000, [$a => 60, $c => 40]));

        $this->assertEqualsCanonicalizing(
            [$a, $c],
            $investor->investmentPlan()->sole()->allocations()->pluck('category_id')->all(),
        );
    }

    public function test_a_valid_plan_is_confirmed_for_rem_review(): void
    {
        [$a, $b, $c, $d] = $this->categories();
        $investor = User::factory()->create();

        $this->actingAs($investor)
            ->post(route('investments.submit'), $this->payload(200000, [$a => 20, $b => 35, $c => 35, $d => 10]))
            ->assertRedirect(route('investments.index'))
            ->assertSessionHasNoErrors();

        $plan = $investor->investmentPlan()->sole();
        $this->assertSame(PlanStatus::Submitted, $plan->status);
        $this->assertNotNull($plan->submitted_at);
    }

    public function test_the_server_rejects_a_total_other_than_100_and_keeps_the_saved_plan(): void
    {
        [$a, $b, $c] = $this->categories();
        $investor = User::factory()->create();
        $this->actingAs($investor)->put(route('investments.update'), $this->payload(100000, [$a => 60, $b => 40]));

        $this->post(route('investments.submit'), $this->payload(100000, [$a => 60, $b => 40, $c => 15]))
            ->assertSessionHasErrors('allocations');

        $plan = $investor->investmentPlan()->sole();
        $this->assertSame(PlanStatus::Draft, $plan->status);
        $this->assertEqualsCanonicalizing([$a, $b], $plan->allocations()->pluck('category_id')->all());
    }

    public function test_a_plan_without_capital_cannot_be_confirmed(): void
    {
        [$a] = $this->categories();

        $this->actingAs(User::factory()->create())
            ->post(route('investments.submit'), $this->payload(0, [$a => 100]))
            ->assertSessionHasErrors('total_capital_eur');
    }

    public function test_input_is_validated(): void
    {
        [$a] = $this->categories();
        $inactive = Category::factory()->inactive()->create();
        $this->actingAs(User::factory()->create());

        $this->put(route('investments.update'), $this->payload(100000, [$a => 120]))
            ->assertSessionHasErrors('allocations.0.percent');
        $this->put(route('investments.update'), $this->payload(100000, [$inactive->id => 50]))
            ->assertSessionHasErrors('allocations.0.category_id');
        $this->put(route('investments.update'), $this->payload(100000, [999 => 50]))
            ->assertSessionHasErrors('allocations.0.category_id');
        $this->put(route('investments.update'), ['total_capital_eur' => 100_000_001, 'allocations' => []])
            ->assertSessionHasErrors('total_capital_eur');
        $this->put(route('investments.update'), ['total_capital_eur' => -5, 'allocations' => []])
            ->assertSessionHasErrors('total_capital_eur');
    }

    public function test_editing_a_submitted_plan_moves_it_back_to_draft_and_is_audited(): void
    {
        [$a, $b] = $this->categories();
        $investor = User::factory()->create();
        $this->actingAs($investor)->post(route('investments.submit'), $this->payload(100000, [$a => 50, $b => 50]));

        $this->put(route('investments.update'), $this->payload(100000, [$a => 70, $b => 30]));

        $plan = $investor->investmentPlan()->sole();
        $this->assertSame(PlanStatus::Draft, $plan->status);
        $this->assertNull($plan->submitted_at);

        $log = AuditLog::where('auditable_type', 'investment_plan')->latest('id')->firstOrFail();
        $this->assertSame(AuditAction::Updated, $log->action);
        $this->assertSame('submitted', $log->old_values['status'] ?? null);
        $this->assertSame('draft', $log->new_values['status'] ?? null);
    }

    public function test_saving_only_ever_touches_the_signed_in_investors_own_plan(): void
    {
        [$a] = $this->categories();
        $other = InvestmentPlan::factory()->submitted()->create(['total_capital_eur' => 50000]);
        $investor = User::factory()->create();

        $this->actingAs($investor)->put(route('investments.update'), $this->payload(100000, [$a => 100]));

        $this->assertSame(PlanStatus::Submitted, $other->fresh()?->status);
        $this->assertSame('50000.00', $other->fresh()?->total_capital_eur);
        $this->assertSame(2, InvestmentPlan::count());
    }

    public function test_admins_see_the_page_read_only_and_cannot_save_a_plan(): void
    {
        [$a] = $this->categories();
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->get(route('investments.index'))
            ->assertInertia(fn (Assert $page) => $page->where('canEdit', false));

        $this->put(route('investments.update'), $this->payload(100000, [$a => 100]))->assertForbidden();
        $this->assertSame(0, InvestmentPlan::count());
    }

    public function test_unapproved_users_never_reach_the_page(): void
    {
        $this->get(route('investments.index'))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->pending()->create())
            ->put(route('investments.update'), ['total_capital_eur' => 1000, 'allocations' => []])
            ->assertRedirect(route('account.pending'));
    }
}
