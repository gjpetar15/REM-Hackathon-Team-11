<?php

namespace App\Http\Controllers;

use App\Actions\Allocations\SubmitAllocations;
use App\Actions\Allocations\UpdateAllocation;
use App\Actions\Allocations\WithdrawAllocation;
use App\Domain\Portfolio\InvestorBalance;
use App\Domain\Portfolio\Money;
use App\Enums\AllocationStatus;
use App\Enums\ProjectStatus;
use App\Models\Allocation;
use App\Models\Category;
use App\Models\Payment;
use App\Models\Project;
use App\Models\User;
use App\Support\AllocationData;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * My Investments (task 18): the investor's balance, allocations and
 * payments, and the one-screen allocation of unallocated money.
 * Always the signed-in investor's own data; allocation routes are checked
 * by AllocationPolicy (own + pending only).
 */
class InvestmentsController extends Controller
{
    private const MAX_EUR = 100_000_000;

    public function index(#[CurrentUser] User $user): Response
    {
        $allocations = $user->allocations()
            ->with('project.category')
            ->where('status', '!=', AllocationStatus::Withdrawn)
            ->orderByDesc('submitted_at')
            ->orderByDesc('id')
            ->get();
        $payments = $user->payments()->orderByDesc('paid_on')->orderByDesc('id')->get();

        return Inertia::render('investments/index', [
            // From the rows below: no extra round trip to the database.
            'balance' => InvestorBalance::fromModels($payments, $allocations)->toArray(),
            'allocations' => $allocations->map(fn (Allocation $allocation): array => AllocationData::forInvestor($allocation))->values(),
            'payments' => $payments->map(fn (Payment $payment): array => AllocationData::paymentForInvestor($payment))->values(),
        ]);
    }

    /**
     * The allocation screen: categories open into their projects, each with a
     * slider. It all runs in the browser; only open projects are offered.
     */
    public function allocate(Request $request, #[CurrentUser] User $user): Response
    {
        $categories = Category::query()
            ->active()
            ->with(['projects' => fn ($projects) => $projects
                ->published()
                ->where('status', ProjectStatus::Active)
                ->orderBy('name')])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->filter(fn (Category $category): bool => $category->projects->isNotEmpty());

        return Inertia::render('investments/allocate', [
            'unallocatedEur' => InvestorBalance::for($user)->toArray()['unallocatedEur'],
            'categories' => $categories->map(fn (Category $category): array => [
                'id' => $category->id,
                'slug' => $category->slug,
                'name' => $category->localized('name'),
                'icon' => $category->icon,
                'historicalReturnPct' => $category->historical_return_pct === null ? null : (float) $category->historical_return_pct,
                'figureType' => $category->return_figure_type->value,
                'projects' => $category->projects->map(fn (Project $project): array => [
                    'id' => $project->id,
                    'slug' => $project->slug,
                    'name' => $project->name,
                    'location' => $project->location,
                    'targetReturnPct' => $project->target_return_pct === null ? null : (float) $project->target_return_pct,
                    'coverImageUrl' => $project->coverImageUrl(),
                ])->values(),
            ])->values(),
            // "Allocate to this project" from the project page.
            'preselectedProject' => $request->string('project')->limit(120)->toString() ?: null,
        ]);
    }

    public function store(Request $request, #[CurrentUser] User $user, SubmitAllocations $submit): RedirectResponse
    {
        $validated = $request->validate([
            'allocations' => ['required', 'array', 'min:1', 'max:50'],
            'allocations.*.project_id' => ['required', 'integer', 'distinct'],
            'allocations.*.amount_eur' => ['required', 'numeric', 'decimal:0,2', 'min:1', 'max:'.self::MAX_EUR],
        ]);

        $amounts = [];
        foreach ($validated['allocations'] as $row) {
            $amounts[(int) $row['project_id']] = Money::toCents($row['amount_eur']);
        }

        $submit->handle($user, $amounts);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Your allocation was sent to REM for confirmation.')]);

        return to_route('investments.index');
    }

    public function update(Request $request, Allocation $allocation, #[CurrentUser] User $user, UpdateAllocation $update): RedirectResponse
    {
        $validated = $request->validate([
            'amount_eur' => ['required', 'numeric', 'decimal:0,2', 'min:1', 'max:'.self::MAX_EUR],
        ]);

        $update->handle($user, $allocation, Money::toCents($validated['amount_eur']));

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The allocation was updated.')]);

        return to_route('investments.index');
    }

    public function withdraw(Allocation $allocation, #[CurrentUser] User $user, WithdrawAllocation $withdraw): RedirectResponse
    {
        $withdraw->handle($user, $allocation);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The allocation was withdrawn. The money is unallocated again.')]);

        return to_route('investments.index');
    }
}
