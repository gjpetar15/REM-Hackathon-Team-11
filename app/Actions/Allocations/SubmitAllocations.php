<?php

namespace App\Actions\Allocations;

use App\Domain\Portfolio\InvestorBalance;
use App\Domain\Portfolio\Money;
use App\Enums\AllocationStatus;
use App\Enums\ProjectStatus;
use App\Models\Allocation;
use App\Models\Project;
use App\Models\User;
use App\Support\UnallocatedReminders;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

/**
 * The investor sends allocations to REM: EUR amounts on active, published
 * projects, at most their unallocated money (task 18). They are created as
 * "pending"; money added to a project that already has a pending allocation
 * is added to it.
 */
class SubmitAllocations
{
    use LocksInvestorBalance;

    /**
     * @param  array<int, int>  $amountsByProject  project id => amount in cents
     * @return Collection<int, Allocation>
     *
     * @throws ValidationException
     */
    public function handle(User $investor, array $amountsByProject): Collection
    {
        Gate::forUser($investor)->authorize('create', Allocation::class);

        $amountsByProject = array_filter($amountsByProject, fn (int $cents): bool => $cents > 0);

        if ($amountsByProject === []) {
            throw ValidationException::withMessages([
                'allocations' => __('Choose at least one project and enter an amount.'),
            ]);
        }

        $allocations = DB::transaction(function () use ($investor, $amountsByProject): Collection {
            $investor = $this->lockInvestor($investor);
            $this->ensureAvailable(InvestorBalance::for($investor), array_sum($amountsByProject), field: 'allocations');

            $projects = Project::query()
                ->published()
                ->where('status', ProjectStatus::Active)
                ->whereIn('id', array_keys($amountsByProject))
                ->get()
                ->keyBy('id');

            if ($projects->count() !== count($amountsByProject)) {
                throw ValidationException::withMessages([
                    'allocations' => __('One of the selected projects is no longer open for allocations.'),
                ]);
            }

            $saved = new Collection;

            foreach ($amountsByProject as $projectId => $cents) {
                $allocation = Allocation::query()
                    ->where('investor_id', $investor->id)
                    ->where('project_id', $projectId)
                    ->where('status', AllocationStatus::Pending)
                    ->lockForUpdate()
                    ->first() ?? new Allocation;

                $allocation->forceFill([
                    'investor_id' => $investor->id,
                    'project_id' => $projectId,
                    'amount_eur' => Money::toDecimal(Money::toCents($allocation->amount_eur ?? 0) + $cents),
                    'status' => AllocationStatus::Pending,
                    'submitted_at' => now(),
                ])->save();

                $saved->push($allocation);
            }

            return $saved;
        });

        UnallocatedReminders::sync($investor);

        return $allocations;
    }
}
