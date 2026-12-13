<?php

namespace Tests\Feature\Admin;

use App\Enums\AllocationStatus;
use App\Models\Allocation;
use App\Models\AuditLog;
use App\Models\Payment;
use App\Models\User;
use App\Notifications\AllocationConfirmed;
use App\Notifications\AllocationDeclined;
use App\Notifications\PaymentRecorded;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Task 18, admin side: payments are the investor's money; REM confirms
 * (locks) or declines each allocation.
 */
class PaymentsAndConfirmationsTest extends TestCase
{
    use RefreshDatabase;

    public function test_recording_a_payment_notifies_the_investor_and_restarts_the_reminders(): void
    {
        Notification::fake();
        $admin = User::factory()->admin()->create();
        $investor = User::factory()->create(['reminders_sent' => 3, 'unallocated_since' => now()->subMonth()]);

        $this->actingAs($admin)
            ->post(route('admin.payments.store', $investor), [
                'amount_eur' => '25000.50',
                'paid_on' => now()->subDay()->toDateString(),
                'reference' => 'REM-2026-300',
                'note' => 'Wire from Komercijalna',
            ])
            ->assertRedirect(route('admin.users.show', $investor));

        $this->assertDatabaseHas('payments', ['investor_id' => $investor->id, 'amount_eur' => '25000.50', 'created_by' => $admin->id]);
        Notification::assertSentTo($investor, PaymentRecorded::class, fn ($notification, array $channels) => $channels === ['database']);

        $investor->refresh();
        $this->assertSame(0, $investor->reminders_sent);
        $this->assertTrue($investor->unallocated_since?->isToday());
        $this->assertSame(1, AuditLog::where('auditable_type', 'payment')->where('actor_id', $admin->id)->count());
    }

    public function test_payments_cannot_drop_below_what_the_investor_already_allocated(): void
    {
        $admin = User::factory()->admin()->create();
        $investor = User::factory()->create();
        $first = Payment::factory()->for($investor, 'investor')->create(['amount_eur' => 60000]);
        $second = Payment::factory()->for($investor, 'investor')->create(['amount_eur' => 40000]);
        Allocation::factory()->for($investor, 'investor')->confirmed()->create(['amount_eur' => 50000]);
        Allocation::factory()->for($investor, 'investor')->create(['amount_eur' => 30000]);

        $this->actingAs($admin);

        // 100.000 € paid, 80.000 € allocated: 20.000 € can go, not more.
        $this->delete(route('admin.payments.destroy', $second))->assertSessionHasErrors('amount_eur');
        $this->put(route('admin.payments.update', $first), ['amount_eur' => 39999.99, 'paid_on' => now()->toDateString()])
            ->assertSessionHasErrors('amount_eur');
        $this->assertSame('60000.00', $first->refresh()->amount_eur);

        $this->put(route('admin.payments.update', $first), ['amount_eur' => 40000, 'paid_on' => now()->toDateString()])
            ->assertRedirect(route('admin.users.show', $investor));
        $this->assertSame('40000.00', $first->refresh()->amount_eur);

        $this->put(route('admin.payments.update', $second), ['amount_eur' => 60000, 'paid_on' => now()->toDateString(), 'note' => 'Corrected'])
            ->assertRedirect();
        $this->delete(route('admin.payments.destroy', $second))->assertSessionHasErrors('amount_eur');
    }

    public function test_declining_needs_a_reason_the_investor_sees_and_frees_the_money(): void
    {
        Notification::fake();
        $admin = User::factory()->admin()->create();
        $investor = User::factory()->create();
        Payment::factory()->for($investor, 'investor')->create(['amount_eur' => 20000]);
        $allocation = Allocation::factory()->for($investor, 'investor')->create(['amount_eur' => 20000]);

        $this->actingAs($admin)
            ->patch(route('admin.allocations.decline', $allocation), ['reason' => ''])
            ->assertSessionHasErrors('reason');

        $this->patch(route('admin.allocations.decline', $allocation), ['reason' => 'The project is fully funded.'])
            ->assertRedirect();

        $allocation->refresh();
        $this->assertSame(AllocationStatus::Declined, $allocation->status);
        $this->assertSame('The project is fully funded.', $allocation->decline_reason);
        Notification::assertSentTo($investor, AllocationDeclined::class, fn ($notification, array $channels) => in_array('mail', $channels, true) && in_array('database', $channels, true));
        $this->assertNotNull($investor->refresh()->unallocated_since);

        $this->actingAs($investor)
            ->get(route('investments.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('balance.unallocatedEur', 20000)
                ->where('allocations.0.declineReason', 'The project is fully funded.'));
    }

    public function test_a_decided_allocation_cannot_be_decided_again(): void
    {
        $admin = User::factory()->admin()->create();
        $declined = Allocation::factory()->declined()->create();
        $confirmed = Allocation::factory()->confirmed()->create();

        $this->actingAs($admin);
        $this->patch(route('admin.allocations.confirm', $declined))->assertForbidden();
        $this->patch(route('admin.allocations.decline', $confirmed), ['reason' => 'Changed my mind'])->assertForbidden();

        $this->assertSame(AllocationStatus::Declined, $declined->refresh()->status);
        $this->assertSame(AllocationStatus::Confirmed, $confirmed->refresh()->status);
    }

    public function test_confirming_is_refused_when_the_payments_no_longer_cover_the_allocations(): void
    {
        $admin = User::factory()->admin()->create();
        $allocation = Allocation::factory()->create(['amount_eur' => 10000]);

        $this->actingAs($admin)
            ->patch(route('admin.allocations.confirm', $allocation))
            ->assertSessionHasErrors('allocation');

        $this->assertSame(AllocationStatus::Pending, $allocation->refresh()->status);
    }

    public function test_confirm_all_locks_every_pending_allocation_of_one_investor(): void
    {
        Notification::fake();
        $admin = User::factory()->admin()->create();
        $investor = User::factory()->create();
        Payment::factory()->for($investor, 'investor')->create(['amount_eur' => 100000]);
        Allocation::factory()->for($investor, 'investor')->count(3)->create(['amount_eur' => 10000]);
        $someoneElses = Allocation::factory()->create();

        $this->actingAs($admin)
            ->post(route('admin.allocations.confirm-all', $investor))
            ->assertRedirect();

        $this->assertSame(3, $investor->allocations()->where('status', AllocationStatus::Confirmed)->count());
        $this->assertSame(AllocationStatus::Pending, $someoneElses->refresh()->status);
        Notification::assertSentToTimes($investor, AllocationConfirmed::class, 3);
    }

    public function test_the_investor_page_shows_payments_with_notes_and_allocations(): void
    {
        $admin = User::factory()->admin()->create(['name' => 'Alina Admin']);
        $investor = User::factory()->create();
        Payment::factory()->for($investor, 'investor')->create(['amount_eur' => 80000, 'note' => 'Internal only', 'created_by' => $admin->id]);
        Allocation::factory()->for($investor, 'investor')->create(['amount_eur' => 30000]);

        $this->actingAs($admin)
            ->get(route('admin.users.show', $investor))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/users/show')
                ->where('balance.paidEur', 80000)
                ->where('balance.pendingEur', 30000)
                ->where('payments.0.note', 'Internal only')
                ->where('payments.0.createdBy', 'Alina Admin')
                ->where('allocations.0.status', 'pending')
                ->where('can.invite', false)
                ->where('can.recordPayments', true)
                ->where('can.changeStatus', true));
    }

    public function test_the_admin_bell_lists_the_newest_allocations_waiting_for_rem(): void
    {
        $admin = User::factory()->admin()->create();
        $investor = User::factory()->create(['name' => 'Elena Petrova']);
        Allocation::factory()->for($investor, 'investor')->count(7)->create();
        Allocation::factory()->for($investor, 'investor')->confirmed()->create();

        $this->actingAs($admin)
            ->getJson(route('admin.allocations.feed'))
            ->assertOk()
            ->assertJsonPath('total', 7)
            ->assertJsonCount(6, 'allocations')
            ->assertJsonPath('allocations.0.investor.name', 'Elena Petrova')
            ->assertJsonPath('allocations.0.status', 'pending');

        $this->actingAs($investor)
            ->getJson(route('admin.allocations.feed'))
            ->assertForbidden();
    }
}
