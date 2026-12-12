<?php

namespace Tests\Feature\Authorization;

use App\Http\Resources\PublicInvestorResource;
use App\Models\InvestmentPlan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicInvestorResourceTest extends TestCase
{
    use RefreshDatabase;

    public function test_an_anonymous_investor_is_shown_by_alias_only(): void
    {
        $investor = User::factory()->create(['name' => 'Ana Trajkovska']);
        InvestmentPlan::factory()->for($investor, 'investor')->create(['total_capital_eur' => 200000]);

        $data = (new PublicInvestorResource($investor->load('investmentPlan')))->resolve();

        $this->assertSame(['id', 'display_name'], array_keys($data));
        $this->assertStringContainsString((string) $investor->public_alias, $data['display_name']);
        $this->assertStringNotContainsString('Ana', $data['display_name']);
        $this->assertStringNotContainsString('200', json_encode($data) ?: '');
    }

    public function test_a_visible_investor_is_shown_by_name(): void
    {
        $investor = User::factory()->visible()->create(['name' => 'Ana Trajkovska']);

        $data = (new PublicInvestorResource($investor))->resolve();

        $this->assertSame('Ana Trajkovska', $data['display_name']);
        $this->assertSame(['id', 'display_name'], array_keys($data));
    }
}
