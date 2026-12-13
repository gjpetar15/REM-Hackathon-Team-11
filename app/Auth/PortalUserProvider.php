<?php

namespace App\Auth;

use App\Enums\AllocationStatus;
use App\Models\Allocation;
use Illuminate\Auth\EloquentUserProvider;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/**
 * Loads the signed-in user together with the two numbers every page shows:
 * the unread notifications behind the investor's bell and the allocations
 * waiting for REM on the admin's bell and sidebar. With the database far away,
 * that saves one round trip on every request (HandleInertiaRequests reads
 * them, falling back to a query when the user came from elsewhere).
 */
class PortalUserProvider extends EloquentUserProvider
{
    /**
     * @param  Model|null  $model
     * @return Builder<Model>
     */
    protected function newModelQuery($model = null)
    {
        return parent::newModelQuery($model)
            ->withCount(['unreadNotifications as unread_notifications_count'])
            ->addSelect([
                'pending_allocations_count' => Allocation::query()
                    ->selectRaw('count(*)')
                    ->where('status', AllocationStatus::Pending),
            ]);
    }
}
