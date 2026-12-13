<?php

namespace App\Http\Controllers\Admin;

use App\Models\AuditLog;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AuditLogController
{
    public function index(): Response
    {
        Gate::authorize('viewAny', AuditLog::class);

        $entries = AuditLog::query()
            ->with('actor')
            ->latest('id')
            ->paginate(30)
            ->through(fn (AuditLog $entry): array => [
                'id' => $entry->id,
                'actor' => $entry->actor_id === null ? __('System') : $entry->actor->name,
                'table' => $this->tableName($entry->auditable_type),
                'recordId' => $entry->auditable_id,
                'action' => $entry->action->value,
                'createdAt' => $entry->created_at?->toIso8601String(),
                'oldValues' => $entry->old_values,
                'newValues' => $entry->new_values,
            ]);

        return Inertia::render('admin/audit-log/index', [
            'entries' => $entries,
        ]);
    }

    private function tableName(string $type): string
    {
        return match ($type) {
            'user' => 'users',
            'investment_plan' => 'investment_plans',
            'plan_allocation' => 'plan_allocations',
            'project_update' => 'project_updates',
            'payment' => 'payments',
            'allocation' => 'allocations',
            default => Str::snake(class_basename($type)),
        };
    }
}
