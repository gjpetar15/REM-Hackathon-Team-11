<?php

namespace App\Models;

use App\Enums\AccountStatus;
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
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Laravel\Fortify\TwoFactorAuthenticatable;

/**
 * An investor or REM admin.
 *
 * role, account_status, status_* and public_alias are deliberately NOT
 * fillable: they can only change through the methods below (used by admin
 * actions), never through a request payload.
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
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'email', 'password', 'phone', 'visibility', 'locale', 'privacy_accepted_at'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable implements HasLocalePreference, MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use Auditable, HasFactory, Notifiable, TwoFactorAuthenticatable;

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
        ];
    }

    /**
     * The investor's current allocation plan (one per investor in the MVP).
     *
     * @return HasOne<InvestmentPlan, $this>
     */
    public function investmentPlan(): HasOne
    {
        return $this->hasOne(InvestmentPlan::class, 'investor_id');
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
     * Emails and notifications go out in the investor's own language,
     * also when they are sent from a queue or by an admin (task 06).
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
     * Approve, reject, deactivate or reactivate the account. Authorize the
     * caller with UserPolicy::changeStatus before calling this.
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
     * Sign-ups are not logged; approvals, rejections, role changes and
     * deletions are, so it is always clear which admin did what.
     *
     * @return list<AuditAction>
     */
    protected function auditEvents(): array
    {
        return [AuditAction::Updated, AuditAction::Deleted];
    }

    /**
     * @return list<string>
     */
    protected function auditOnly(): array
    {
        return ['role', 'account_status', 'status_note'];
    }

    public static function generatePublicAlias(): string
    {
        do {
            $alias = (string) random_int(10000, 99999);
        } while (static::query()->where('public_alias', $alias)->exists());

        return $alias;
    }
}
