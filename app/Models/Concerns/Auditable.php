<?php

namespace App\Models\Concerns;

use App\Enums\AuditAction;
use App\Models\AuditLog;
use App\Support\Audit;
use Illuminate\Support\Facades\Auth;

/**
 * Records who created, changed or deleted a model, with the old and new
 * values, in audit_logs (brief §06, Security). The actor is the signed-in
 * user (null for seeders and console commands).
 *
 * Narrow what a model logs by overriding auditEvents() and auditOnly().
 */
trait Auditable
{
    public static function bootAuditable(): void
    {
        static::created(fn (self $model) => $model->recordAudit(AuditAction::Created));
        static::updated(fn (self $model) => $model->recordAudit(AuditAction::Updated));
        static::deleted(fn (self $model) => $model->recordAudit(AuditAction::Deleted));
    }

    /**
     * Which events are written to the audit log.
     *
     * @return list<AuditAction>
     */
    protected function auditEvents(): array
    {
        return [AuditAction::Created, AuditAction::Updated, AuditAction::Deleted];
    }

    /**
     * Limit the log to these attributes (null = every attribute).
     *
     * @return list<string>|null
     */
    protected function auditOnly(): ?array
    {
        return null;
    }

    /**
     * Attributes that are never logged.
     *
     * @return list<string>
     */
    protected function auditExclude(): array
    {
        return [
            'created_at',
            'updated_at',
            'password',
            'remember_token',
            'two_factor_secret',
            'two_factor_recovery_codes',
        ];
    }

    protected function recordAudit(AuditAction $action): void
    {
        if (! Audit::isEnabled() || ! in_array($action, $this->auditEvents(), true)) {
            return;
        }

        $changes = $this->getChanges();

        [$old, $new] = match ($action) {
            AuditAction::Created => [null, $this->auditableValues($this->getAttributes())],
            AuditAction::Updated => [
                $this->auditableValues(array_intersect_key($this->getRawOriginal(), $changes)),
                $this->auditableValues($changes),
            ],
            AuditAction::Deleted => [$this->auditableValues($this->getRawOriginal()), null],
        };

        // Nothing we track changed (e.g. only updated_at, or an attribute outside auditOnly()).
        if ($action === AuditAction::Updated && $new === []) {
            return;
        }

        AuditLog::create([
            'actor_id' => Auth::id(),
            'auditable_type' => $this->getMorphClass(),
            'auditable_id' => $this->getKey(),
            'action' => $action,
            'old_values' => $old,
            'new_values' => $new,
        ]);
    }

    /**
     * @param  array<string, mixed>  $values
     * @return array<string, mixed>
     */
    private function auditableValues(array $values): array
    {
        $only = $this->auditOnly();

        if ($only !== null) {
            $values = array_intersect_key($values, array_flip($only));
        }

        return array_diff_key($values, array_flip($this->auditExclude()));
    }
}
