<?php

namespace App\Models;

use App\Enums\AccountStatus;
use App\Enums\AllocationStatus;
use App\Enums\AuditAction;
use App\Enums\Locale;
use App\Enums\Role;
use App\Enums\Visibility;
use App\Models\Concerns\Auditable;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Contracts\Translation\HasLocalePreference;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Laravel\Fortify\TwoFactorAuthenticatable;
use NotificationChannels\WebPush\HasPushSubscriptions;

/**
 * An investor or REM admin.
 *
 * role, account_status, status_*, invited_*, the reminder columns and
 * public_alias are deliberately NOT fillable: they only change through the
 * methods below and the task 18 actions, never through a request payload.
 *
 * Investors join by invitation only (task 18): an admin creates the account
 * as "pending" and it becomes "approved" when the investor accepts the
 * invitation and sets a password.
 *
 * @property int $id
 * @property string $name
 * @property string $email
 * @property string|null $phone
 * @property Carbon|null $email_verified_at
 * @property string $password
 * @property Role $role
 * @property AccountStatus $account_status
 * @property Carbon|null $status_changed_at
 * @property int|null $status_changed_by
 * @property string|null $status_note
 * @property Visibility $visibility
 * @property string|null $public_alias
 * @property Locale $locale
 * @property Carbon|null $privacy_accepted_at
 * @property Carbon|null $invited_at
 * @property int|null $invited_by
 * @property bool $email_reminders
 * @property Carbon|null $unallocated_since
 * @property int $reminders_sent
 * @property Carbon|null $last_reminded_at
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'email', 'password', 'phone', 'visibility', 'locale', 'privacy_accepted_at', 'email_reminders'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable implements HasLocalePreference, MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use Auditable, HasFactory, HasPushSubscriptions, Notifiable, TwoFactorAuthenticatable;

    /**
     * Same defaults as the database, so a fresh model is consistent before it is reloaded.
     *
     * @var array<string, mixed>
     */
    protected $attributes = [
        'role' => 'investor',
        'account_status' => 'pending',
        'visibility' => 'anonymous',
        'locale' => 'mk',
        'email_reminders' => true,
        'reminders_sent' => 0,
    ];

    protected static function booted(): void
    {
        static::creating(function (User $user): void {
            $user->public_alias ??= static::generatePublicAlias();
        });
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'role' => Role::class,
            'account_status' => AccountStatus::class,
            'status_changed_at' => 'datetime',
            'visibility' => Visibility::class,
            'locale' => Locale::class,
            'privacy_accepted_at' => 'datetime',
            'invited_at' => 'datetime',
            'email_reminders' => 'boolean',
            'unallocated_since' => 'datetime',
            'reminders_sent' => 'integer',
            'last_reminded_at' => 'datetime',
        ];
    }

    /**
     * Money the investor paid to REM, as recorded by admins (task 18).
     *
     * @return HasMany<Payment, $this>
     */
    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class, 'investor_id');
    }

    /**
     * The investor's money put on projects (task 18).
     *
     * @return HasMany<Allocation, $this>
     */
    public function allocations(): HasMany
    {
        return $this->hasMany(Allocation::class, 'investor_id');
    }

    /**
     * The admin who sent the last invitation.
     *
     * @return BelongsTo<User, $this>
     */
    public function invitedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'invited_by');
    }

    /**
     * Adds paid_total, confirmed_total and pending_total for
     * InvestorBalance::fromTotals(), without one query per row in lists.
     *
     * @param  Builder<User>  $query
     */
    public function scopeWithBalanceTotals(Builder $query): void
    {
        $query
            ->withSum('payments as paid_total', 'amount_eur')
            ->withSum(['allocations as confirmed_total' => fn ($allocations) => $allocations->where('status', AllocationStatus::Confirmed)], 'amount_eur')
            ->withSum(['allocations as pending_total' => fn ($allocations) => $allocations->where('status', AllocationStatus::Pending)], 'amount_eur');
    }

    /**
     * The admin who last approved, rejected or deactivated this account.
     *
     * @return BelongsTo<User, $this>
     */
    public function statusChangedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'status_changed_by');
    }

    /**
     * Emails (verification, password reset, notifications) go out in the
     * user's own language, even when they are queued.
     */
    public function preferredLocale(): string
    {
        return $this->locale->value;
    }

    public function isApproved(): bool
    {
        return $this->account_status === AccountStatus::Approved;
    }

    /**
     * An admin only counts as an admin while the account is approved.
     */
    public function isAdmin(): bool
    {
        return $this->role === Role::Admin && $this->isApproved();
    }

    public function isApprovedInvestor(): bool
    {
        return $this->role === Role::Investor && $this->isApproved();
    }

    /**
     * Invited by REM, but the invitation has not been accepted yet.
     */
    public function isInvited(): bool
    {
        return $this->account_status === AccountStatus::Pending;
    }

    /**
     * Remember which admin sent the (latest) invitation and when.
     */
    public function markInvited(User $by): void
    {
        $this->forceFill([
            'invited_at' => now(),
            'invited_by' => $by->id,
        ])->save();
    }

    /**
     * The investor accepted the invitation: set their password and open the
     * portal. Opening the emailed link proves they own the address, so the
     * email counts as verified.
     */
    public function acceptInvitation(string $password): void
    {
        $this->forceFill([
            'password' => $password,
            'email_verified_at' => $this->email_verified_at ?? now(),
            'privacy_accepted_at' => now(),
            'account_status' => AccountStatus::Approved,
            'status_changed_at' => now(),
            'status_changed_by' => $this->id,
            'status_note' => null,
        ])->save();
    }

    /**
     * Deactivate or reactivate the account. Authorize the caller with
     * UserPolicy::changeStatus before calling this.
     */
    public function changeAccountStatus(AccountStatus $status, User $by, ?string $note = null): void
    {
        $this->forceFill([
            'account_status' => $status,
            'status_changed_at' => now(),
            'status_changed_by' => $by->id,
            'status_note' => $note,
        ])->save();
    }

    /**
     * Promote or demote the user. Authorize with UserPolicy::changeRole first.
     */
    public function changeRole(Role $role): void
    {
        $this->forceFill(['role' => $role])->save();
    }

    /**
     * The only name other investors may ever see: the real name when the
     * investor chose to be visible, otherwise the anonymous alias.
     */
    public function publicDisplayName(): string
    {
        if ($this->visibility === Visibility::Visible) {
            return $this->name;
        }

        return (string) trans('Anonymous investor #:alias', ['alias' => $this->public_alias]);
    }

    /**
     * Accounts are only created by admins (invitations), so creation, status
     * and role changes, (re)sent invitations and deletions are all logged:
     * it is always clear which admin did what.
     *
     * @return list<AuditAction>
     */
    protected function auditEvents(): array
    {
        return [AuditAction::Created, AuditAction::Updated, AuditAction::Deleted];
    }

    /**
     * @return list<string>
     */
    protected function auditOnly(): array
    {
        return ['email', 'role', 'account_status', 'status_note', 'invited_at', 'invited_by'];
    }

    public static function generatePublicAlias(): string
    {
        do {
            $alias = (string) random_int(10000, 99999);
        } while (static::query()->where('public_alias', $alias)->exists());

        return $alias;
    }
}
