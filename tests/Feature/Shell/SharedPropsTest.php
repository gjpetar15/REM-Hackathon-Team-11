<?php

namespace Tests\Feature\Shell;

use App\Models\Allocation;
use App\Models\User;
use App\Notifications\UnallocatedFundsReminder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Props the shell reads on every page (task 06).
 */
class SharedPropsTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_demo_badge_follows_demo_mode(): void
    {
        $user = User::factory()->create();

        config(['app.demo_mode' => true]);
        $this->actingAs($user)->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page->where('demoMode', true));

        config(['app.demo_mode' => false]);
        $this->actingAs($user)->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page->where('demoMode', false));
    }

    public function test_admin_pages_share_the_number_of_allocations_waiting_for_rem(): void
    {
        Allocation::factory()->count(3)->create();
        Allocation::factory()->confirmed()->create();
        Allocation::factory()->declined()->create();

        $this->actingAs(User::factory()->admin()->create())
            ->get(route('admin.allocations.index'))
            ->assertInertia(fn (Assert $page) => $page->where('adminNav.pendingAllocations', 3));
    }

    public function test_the_bell_shows_the_number_of_unread_notifications(): void
    {
        $investor = User::factory()->create();
        $investor->notifyNow(new UnallocatedFundsReminder(500000), ['database']);
        $investor->notifyNow(new UnallocatedFundsReminder(400000), ['database']);

        $this->actingAs($investor)->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page->where('notificationsUnread', 2));
    }

    public function test_investor_pages_do_not_query_admin_counts(): void
    {
        $this->actingAs(User::factory()->admin()->create())
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page->where('adminNav', null));
    }
}
