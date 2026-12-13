<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Investors\InvitationResult;
use App\Actions\Investors\InviteInvestor;
use App\Actions\Investors\SendInvitation;
use App\Domain\Portfolio\InvestorBalance;
use App\Enums\AccountStatus;
use App\Enums\Locale;
use App\Enums\Role;
use App\Models\Allocation;
use App\Models\Payment;
use App\Models\User;
use App\Support\AllocationData;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Admin → Investors (tasks 14 and 18): the account list with each
 * investor's balance, creating investors (invitation only), the investor
 * detail page with payments and allocations, (re)sending invitations,
 * deactivation and roles.
 */
class UsersController
{
    private const MAX_EUR = 100_000_000;

    public function index(Request $request, #[CurrentUser] User $admin): Response
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(array_column(AccountStatus::cases(), 'value'))],
        ]);

        $search = trim($validated['search'] ?? '');
        $status = $validated['status'] ?? '';

        $users = User::query()
            ->withBalanceTotals()
            ->when($search !== '', fn ($query) => $query->where(function ($query) use ($search): void {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            }))
            ->when($status !== '', fn ($query) => $query->where('account_status', $status))
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('admin/users/index', [
            'users' => $users->through(fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role->value,
                'status' => $user->account_status->value,
                'invitedAt' => $user->invited_at?->toIso8601String(),
                'balance' => $user->role === Role::Investor ? $this->balanceFromTotals($user)->toArray() : null,
                'createdAt' => $user->created_at?->toIso8601String(),
                'isSelf' => $user->is($admin),
            ]),
            'filters' => ['search' => $search, 'status' => $status],
            'counts' => User::query()
                ->selectRaw('account_status, count(*) as total')
                ->groupBy('account_status')
                ->pluck('total', 'account_status'),
        ]);
    }

    public function create(#[CurrentUser] User $admin): Response
    {
        Gate::forUser($admin)->authorize('create', User::class);

        return Inertia::render('admin/users/create', [
            'today' => now()->toDateString(),
            'inviteValidDays' => intdiv((int) config('auth.passwords.invites.expire'), 60 * 24),
        ]);
    }

    public function store(Request $request, #[CurrentUser] User $admin, InviteInvestor $invite): RedirectResponse
    {
        // Emails are stored in lower case, so "Ana@x.mk" and "ana@x.mk" are one account.
        $request->merge(['email' => mb_strtolower(trim((string) $request->input('email')))]);

        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')],
            'phone' => ['nullable', 'string', 'max:30'],
            'locale' => ['required', Rule::enum(Locale::class)],
            'amount_eur' => ['required', 'numeric', 'decimal:0,2', 'min:1', 'max:'.self::MAX_EUR],
            'paid_on' => ['required', 'date', 'before_or_equal:today'],
            'reference' => ['nullable', 'string', 'max:100'],
        ]);
        $result = $invite->handle($admin, [
            'name' => $request->string('name')->toString(),
            'email' => $request->string('email')->toString(),
            'phone' => $request->filled('phone') ? $request->string('phone')->toString() : null,
            'locale' => $request->string('locale')->toString(),
            'amount_eur' => $request->string('amount_eur')->toString(),
            'paid_on' => $request->string('paid_on')->toString(),
            'reference' => $request->filled('reference') ? $request->string('reference')->toString() : null,
        ]);
        $this->flashInvitation($result, __('The investor was created.'));

        return to_route('admin.users.show', $result->investor);
    }

    public function show(User $user, #[CurrentUser] User $admin): Response
    {
        Gate::forUser($admin)->authorize('view', $user);

        $user->load(['invitedBy:id,name', 'payments.creator:id,name', 'allocations.project.category', 'allocations.decider:id,name']);

        return Inertia::render('admin/users/show', [
            'investor' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'role' => $user->role->value,
                'status' => $user->account_status->value,
                'locale' => $user->locale->value,
                'invitedAt' => $user->invited_at?->toIso8601String(),
                'invitedBy' => $user->invitedBy?->name,
                'createdAt' => $user->created_at?->toIso8601String(),
                'emailReminders' => $user->email_reminders,
            ],
            'balance' => InvestorBalance::fromModels($user->payments, $user->allocations)->toArray(),
            'payments' => $user->payments
                ->sortByDesc(fn (Payment $payment): string => $payment->paid_on->toDateString().'-'.str_pad((string) $payment->id, 10, '0', STR_PAD_LEFT))
                ->map(fn (Payment $payment): array => AllocationData::paymentForAdmin($payment))
                ->values(),
            'allocations' => $user->allocations
                ->sortByDesc('id')
                ->map(fn (Allocation $allocation): array => [
                    ...AllocationData::forInvestor($allocation),
                    'decidedBy' => $allocation->decider?->name,
                ])
                ->values(),
            'can' => [
                'invite' => $admin->can('invite', $user),
                'recordPayments' => $admin->can('create', [Payment::class, $user]),
                'changeStatus' => $admin->can('changeStatus', $user) && ! $user->isInvited(),
            ],
            'today' => now()->toDateString(),
        ]);
    }

    public function resendInvitation(User $user, #[CurrentUser] User $admin, SendInvitation $send): RedirectResponse
    {
        $this->flashInvitation($send->handle($user, $admin), __('A new invitation was created.'));

        return to_route('admin.users.show', $user);
    }

    public function changeStatus(Request $request, User $user, #[CurrentUser] User $admin): RedirectResponse
    {
        Gate::forUser($admin)->authorize('changeStatus', $user);
        $validated = $request->validate([
            'status' => ['required', Rule::in([AccountStatus::Approved->value, AccountStatus::Deactivated->value])],
        ]);
        $status = AccountStatus::from($validated['status']);

        if ($user->isInvited()) {
            throw ValidationException::withMessages([
                'status' => __('This investor has not accepted the invitation yet.'),
            ]);
        }

        $this->ensureAnAdminRemains($user, $status);

        DB::transaction(fn () => $user->changeAccountStatus($status, $admin));

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The account status was updated.')]);

        return back();
    }

    public function changeRole(Request $request, User $user, #[CurrentUser] User $admin): RedirectResponse
    {
        Gate::forUser($admin)->authorize('changeRole', $user);
        $validated = $request->validate([
            'role' => ['required', Rule::in(array_column(Role::cases(), 'value'))],
        ]);
        $role = Role::from($validated['role']);
        $this->ensureAnAdminRemains($user, null, $role);

        DB::transaction(fn () => $user->changeRole($role));

        Inertia::flash('toast', ['type' => 'success', 'message' => __('The user role was updated.')]);

        return back();
    }

    /**
     * The link is shown once on the investor page, to copy when the email
     * does not arrive.
     */
    private function flashInvitation(InvitationResult $result, string $message): void
    {
        Inertia::flash('invitation', [
            'url' => $result->url,
            'expiresAt' => $result->expiresAt->toIso8601String(),
            'emailSent' => $result->emailSent,
        ]);
        Inertia::flash('toast', $result->emailSent
            ? ['type' => 'success', 'message' => $message.' '.__('The invitation email was sent.')]
            : ['type' => 'warning', 'message' => $message.' '.__('The email could not be sent: copy the invitation link instead.')]);
    }

    private function balanceFromTotals(User $user): InvestorBalance
    {
        $attributes = $user->getAttributes();

        return InvestorBalance::fromTotals(
            $attributes['paid_total'] ?? null,
            $attributes['confirmed_total'] ?? null,
            $attributes['pending_total'] ?? null,
        );
    }

    private function ensureAnAdminRemains(User $target, ?AccountStatus $status = null, ?Role $role = null): void
    {
        $remainsAdmin = ($role ?? $target->role) === Role::Admin
            && ($status ?? $target->account_status) === AccountStatus::Approved;

        if ($remainsAdmin || ! $target->isAdmin()) {
            return;
        }

        $anotherAdminExists = User::query()
            ->whereKeyNot($target->id)
            ->where('role', Role::Admin)
            ->where('account_status', AccountStatus::Approved)
            ->exists();

        if (! $anotherAdminExists) {
            throw ValidationException::withMessages([
                'status' => __('At least one approved admin account must remain active.'),
            ]);
        }
    }
}
