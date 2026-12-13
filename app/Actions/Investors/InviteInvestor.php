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
 * An admin creates an account (task 18: registration is by invitation
 * only): an investor with their first payment, or another admin, who needs
 * nothing but a name and an email. The account starts as "pending" with an
 * unusable password; the invitation email lets them set their own.
 */
class InviteInvestor
{
    public function __construct(private readonly SendInvitation $sendInvitation) {}

    /**
     * @param  array{role: Role, name: string, email: string, phone?: string|null, locale: string, payment: array{amount_eur: int|float|string, paid_on: string, reference?: string|null}|null}  $data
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
                'role' => $data['role'],
                'account_status' => AccountStatus::Pending,
                'status_changed_at' => now(),
                'status_changed_by' => $admin->id,
            ])->save();

            // Admins do not invest: only an investor starts with a payment.
            $paid = $data['payment'];

            if ($data['role'] === Role::Investor && $paid !== null) {
                $payment = new Payment([
                    'amount_eur' => Money::toDecimal(Money::toCents($paid['amount_eur'])),
                    'paid_on' => $paid['paid_on'],
                    'reference' => filled($paid['reference'] ?? null) ? trim((string) $paid['reference']) : null,
                ]);
                $payment->forceFill(['investor_id' => $investor->id, 'created_by' => $admin->id])->save();
            }

            return $investor;
        });

        return $this->sendInvitation->handle($investor, $admin);
    }
}
