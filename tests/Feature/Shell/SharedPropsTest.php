<?php

namespace Tests\Feature\Shell;

use App\Models\Allocation;
use App\Models\User;
use App\Notifications\UnallocatedFundsReminder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Props the shell reads on every page (task 06).
 */
class SharedPropsTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_portal_presents_itself_as_the_real_service(): void
    {
        // No demo badge or "simulated data" switch is shared with the pages.
        $this->actingAs(User::factory()->create())->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page->missing('demoMode'));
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
        $this->actingAs(User::factory()->create())
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page->where('adminNav', null));
    }

    public function test_admin_pages_do_not_count_investor_notifications(): void
    {
        $admin = User::factory()->admin()->create();
        $admin->notifyNow(new UnallocatedFundsReminder(500000), ['database']);

        $this->actingAs($admin)
            ->get(route('admin.allocations.index'))
            ->assertInertia(fn (Assert $page) => $page->where('notificationsUnread', 0));
    }

    public function test_the_signed_in_user_is_loaded_with_the_bell_counts_in_one_query(): void
    {
        $investor = User::factory()->create();
        $investor->notifyNow(new UnallocatedFundsReminder(500000), ['database']);
        Allocation::factory()->count(2)->create();

        $loaded = Auth::guard('web')->getProvider()->retrieveById($investor->id);

        $this->assertSame(1, (int) $loaded?->getAttribute('unread_notifications_count'));
        $this->assertSame(2, (int) $loaded?->getAttribute('pending_allocations_count'));
    }
}
