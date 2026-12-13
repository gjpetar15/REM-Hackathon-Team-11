<?php

namespace App\Actions\Investors;

use App\Domain\Portfolio\Money;
use App\Enums\AccountStatus;
use App\Enums\Role;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;

/**
 * An admin creates an investor (task 18: registration is by invitation
 * only). The account starts as "pending" with an unusable password and the
 * first payment recorded; the invitation email lets the investor set their
 * own password.
 */
class InviteInvestor
{
    public function __construct(private readonly SendInvitation $sendInvitation) {}

    /**
     * @param  array{name: string, email: string, phone?: string|null, locale: string, amount_eur: int|float|string, paid_on: string, reference?: string|null}  $data
     */
    public function handle(User $admin, array $data): InvitationResult
    {
        Gate::forUser($admin)->authorize('create', User::class);

        $investor = DB::transaction(function () use ($admin, $data): User {
            $investor = new User;
            $investor->forceFill([
                'name' => trim($data['name']),
                'email' => Str::lower(trim($data['email'])),
                'phone' => filled($data['phone'] ?? null) ? trim((string) $data['phone']) : null,
                'locale' => $data['locale'],
                'password' => Str::password(64),
                'role' => Role::Investor,
                'account_status' => AccountStatus::Pending,
                'status_changed_at' => now(),
                'status_changed_by' => $admin->id,
            ])->save();

            $payment = new Payment([
                'amount_eur' => Money::toDecimal(Money::toCents($data['amount_eur'])),
                'paid_on' => $data['paid_on'],
                'reference' => filled($data['reference'] ?? null) ? trim((string) $data['reference']) : null,
            ]);
            $payment->forceFill(['investor_id' => $investor->id, 'created_by' => $admin->id])->save();

            return $investor;
        });

        return $this->sendInvitation->handle($investor, $admin);
    }
}
