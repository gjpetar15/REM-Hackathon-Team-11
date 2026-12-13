<?php

namespace App\Http\Controllers\Admin;

use App\Models\AuditLog;
use App\Support\AuditTrail;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class AuditLogController
{
    /**
     * The activity log, newest first, in words an admin reads: who did what
     * to which record, and each changed field as "old → new".
     */
    public function index(AuditTrail $trail): Response
    {
        Gate::authorize('viewAny', AuditLog::class);

        $entries = AuditLog::query()->latest('id')->paginate(30);

        return Inertia::render('admin/audit-log/index', [
            'entries' => $entries->setCollection($trail->present($entries->getCollection())),
        ]);
    }
}
