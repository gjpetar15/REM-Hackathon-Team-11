<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Allocations\ConfirmAllocation;
use App\Actions\Allocations\DeclineAllocation;
use App\Enums\AllocationStatus;
use App\Models\Allocation;
use App\Models\User;
use App\Support\AllocationData;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Admin → Confirmations (task 18): allocations waiting for REM, oldest
 * first. Confirming locks an allocation; declining (with a reason the
 * investor sees) frees its money again.
 */
class AllocationsController
{
    public function index(Request $request, #[CurrentUser] User $admin): Response
    {
        Gate::forUser($admin)->authorize('viewAny', Allocation::class);

        $validated = $request->validate([
            'status' => ['nullable', Rule::enum(AllocationStatus::class)],
        ]);
        $status = AllocationStatus::from($validated['status'] ?? AllocationStatus::Pending->value);

        // The per-status counts double as the paginator's total: no second
        // count query (each query is a round trip to the remote database).
        $counts = Allocation::query()
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $allocations = Allocation::query()
            ->with(['investor:id,name,email', 'project.category', 'decider:id,name'])
            ->where('status', $status)
            ->when(
                $status === AllocationStatus::Pending,
                fn ($query) => $query->orderBy('submitted_at')->orderBy('id'),
                fn ($query) => $query->orderByDesc('decided_at')->orderByDesc('id'),
            )
            ->paginate(25, ['*'], 'page', null, (int) ($counts[$status->value] ?? 0))
            ->withQueryString();

        return Inertia::render('admin/allocations/index', [
            'allocations' => $allocations->through(fn (Allocation $allocation): array => AllocationData::forAdmin($allocation)),
            'filters' => ['status' => $status->value],
            'counts' => $counts,
        ]);
    }

    /**
     * The admin bell's dropdown (JSON): the newest allocations waiting for REM
     * and how many there are in all.
     */
    public function feed(#[CurrentUser] User $admin): JsonResponse
    {
        Gate::forUser($admin)->authorize('viewAny', Allocation::class);

        $pending = Allocation::query()
            ->with(['investor:id,name,email', 'project.category'])
            ->where('status', AllocationStatus::Pending)
            ->orderByDesc('submitted_at')
            ->orderByDesc('id')
            ->limit(6)
            ->get();

        return response()->json([
            'total' => Allocation::query()->where('status', AllocationStatus::Pending)->count(),
            'allocations' => $pending->map(fn (Allocation $allocation): array => AllocationData::forAdmin($allocation))->values(),
        ]);
    }

    public function confirm(Allocation $allocation, #[CurrentUser] User $admin, ConfirmAllocation $confirm): RedirectResponse
    {
        $confirm->handle($admin, $allocation);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The allocation was confirmed and is now locked.')]);

        return back();
    }

    public function decline(Request $request, Allocation $allocation, #[CurrentUser] User $admin, DeclineAllocation $decline): RedirectResponse
    {
        $validated = $request->validate([
            'reason' => ['required', 'string', 'max:1000'],
        ]);

        $decline->handle($admin, $allocation, $validated['reason']);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The allocation was declined.')]);

        return back();
    }

    /**
     * Confirm every pending allocation of one investor.
     */
    public function confirmAll(User $user, #[CurrentUser] User $admin, ConfirmAllocation $confirm): RedirectResponse
    {
        $pending = $user->allocations()->where('status', AllocationStatus::Pending)->orderBy('id')->get();

        foreach ($pending as $allocation) {
            $confirm->handle($admin, $allocation);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => trans_choice('{0} Nothing was waiting for confirmation.|{1} :count allocation was confirmed.|[2,*] :count allocations were confirmed.', $pending->count(), ['count' => $pending->count()])]);

        return back();
    }
}
