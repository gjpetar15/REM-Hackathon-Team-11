import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Check,
    Copy,
    Mail,
    ShieldCheck,
    TriangleAlert,
    UserRoundX,
} from 'lucide-react';
import { AccountStatusChip } from '@/components/admin/account-status-chip';
import { AllocationActions } from '@/components/admin/allocation-actions';
import {
    DeletePaymentButton,
    PaymentDialog,
} from '@/components/admin/payment-dialog';
import { AllocationStatusChip } from '@/components/investments/allocation-status-chip';
import { BalanceCard } from '@/components/investments/balance-card';
import { Button } from '@/components/ui/button';
import { useClipboard } from '@/hooks/use-clipboard';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { confirmAll } from '@/routes/admin/allocations';
import {
    index as usersIndex,
    invitation as resendInvitation,
    status as changeStatus,
} from '@/routes/admin/users';
import type { AccountStatus, Role } from '@/types/auth';
import type { PageLayoutProps } from '@/types';
import type {
    AdminAllocation,
    AdminPayment,
    Balance,
} from '@/types/investments';

type Investor = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    role: Role;
    status: AccountStatus;
    locale: 'mk' | 'en';
    invitedAt: string | null;
    invitedBy: string | null;
    createdAt: string | null;
    emailReminders: boolean;
};

type Props = {
    investor: Investor;
    balance: Balance;
    payments: AdminPayment[];
    allocations: AdminAllocation[];
    can: { invite: boolean; recordPayments: boolean; changeStatus: boolean };
    today: string;
};

/** The invitation link, shown once after (re)sending it. */
function InvitationLink() {
    const { flash } = usePage();
    const { t } = useTranslation();
    const { formatDate } = useFormat();
    const [copied, copy] = useClipboard();
    const invitation = flash.invitation;

    if (!invitation) {
        return null;
    }

    return (
        <section
            className={
                invitation.emailSent
                    ? 'grid grid-cols-[minmax(0,1fr)] gap-2 rounded-2xl border border-emerald-300 bg-emerald-100 p-4'
                    : 'grid grid-cols-[minmax(0,1fr)] gap-2 rounded-2xl border border-champagne-300 bg-warning-100 p-4'
            }
        >
            <p className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                {invitation.emailSent ? (
                    <Mail aria-hidden className="size-4" />
                ) : (
                    <TriangleAlert aria-hidden className="size-4" />
                )}
                {invitation.emailSent
                    ? t('The invitation email was sent.')
                    : t(
                          'The email could not be sent: copy the invitation link instead.',
                      )}
            </p>
            <div className="flex flex-wrap items-center gap-2">
                <code className="min-w-0 flex-1 truncate rounded-md bg-card px-3 py-2 text-xs text-ink-700">
                    {invitation.url}
                </code>
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => copy(invitation.url)}
                >
                    {copied === invitation.url ? (
                        <Check aria-hidden />
                    ) : (
                        <Copy aria-hidden />
                    )}
                    {copied === invitation.url ? t('Copied') : t('Copy link')}
                </Button>
            </div>
            <p className="text-xs text-ink-700">
                {t('Valid until :date. It works once.', {
                    date: formatDate(invitation.expiresAt, 'short'),
                })}
            </p>
        </section>
    );
}

/** Resend the invitation, deactivate / reactivate. Roles never change. */
function AccountActions({ investor, can }: Pick<Props, 'investor' | 'can'>) {
    const { t } = useTranslation();
    const inviteForm = useForm({});
    const statusForm = useForm<{ status: AccountStatus }>({
        status: investor.status,
    });

    const setStatus = (status: AccountStatus) => {
        statusForm.transform(() => ({ status }));
        statusForm.patch(changeStatus(investor.id).url, {
            preserveScroll: true,
        });
    };

    return (
        <div className="flex flex-wrap items-center gap-2">
            {can.invite && (
                <Button
                    type="button"
                    size="sm"
                    disabled={inviteForm.processing}
                    onClick={() =>
                        inviteForm.post(resendInvitation(investor.id).url, {
                            preserveScroll: true,
                        })
                    }
                >
                    <Mail aria-hidden />
                    {t('Send a new invitation')}
                </Button>
            )}
            {can.changeStatus && investor.status === 'approved' && (
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={statusForm.processing}
                    onClick={() => setStatus('deactivated')}
                >
                    <UserRoundX aria-hidden />
                    {t('Deactivate')}
                </Button>
            )}
            {can.changeStatus && investor.status === 'deactivated' && (
                <Button
                    type="button"
                    size="sm"
                    disabled={statusForm.processing}
                    onClick={() => setStatus('approved')}
                    className="bg-emerald-700 text-white hover:bg-emerald-800"
                >
                    {t('Reactivate')}
                </Button>
            )}
            {statusForm.errors.status && (
                <p className="w-full text-xs text-danger-600">
                    {statusForm.errors.status}
                </p>
            )}
        </div>
    );
}

/**
 * Admin → Investor (task 18, Figma 18.10): account and invitation, the
 * balance, allocations to confirm or decline, and the payments REM
 * recorded.
 */
export default function AdminUserShow({
    investor,
    balance,
    payments,
    allocations,
    can,
    today,
}: Props) {
    const { t } = useTranslation();
    const { formatDate, formatEUR } = useFormat();
    const confirmAllForm = useForm({});
    const pendingCount = allocations.filter(
        (allocation) => allocation.status === 'pending',
    ).length;
    // Admins manage REM INVEST and do not invest: no money sections.
    const isAdminAccount = investor.role === 'admin';

    return (
        <>
            <Head title={investor.name} />
            <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
                <Link
                    href={usersIndex()}
                    className="inline-flex w-fit items-center gap-2 text-sm font-medium text-ink-700 hover:text-navy-900"
                >
                    <ArrowLeft aria-hidden className="size-4" />
                    {t('Back to users')}
                </Link>

                <section className="grid gap-4 rounded-2xl border border-line bg-card p-5 md:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                            <h2 className="font-display text-2xl text-navy-900">
                                {investor.name}
                            </h2>
                            <p className="text-sm text-ink-500">
                                {[investor.email, investor.phone]
                                    .filter(Boolean)
                                    .join(' · ')}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {isAdminAccount && (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-100 px-2.5 py-1 text-xs font-medium text-navy-800">
                                    <ShieldCheck
                                        aria-hidden
                                        className="size-3.5"
                                    />
                                    {t('Administrator')}
                                </span>
                            )}
                            <AccountStatusChip status={investor.status} />
                        </div>
                    </div>
                    <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
                        <div>
                            <dt className="text-ink-500">{t('Invited')}</dt>
                            <dd className="font-medium text-ink-900">
                                {investor.invitedAt
                                    ? `${formatDate(investor.invitedAt, 'short')}${investor.invitedBy ? ` · ${investor.invitedBy}` : ''}`
                                    : '—'}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-ink-500">{t('Language')}</dt>
                            <dd className="font-medium text-ink-900">
                                {investor.locale === 'en'
                                    ? t('English')
                                    : t('Macedonian')}
                            </dd>
                        </div>
                        {!isAdminAccount && (
                            <div>
                                <dt className="text-ink-500">
                                    {t('Reminder emails')}
                                </dt>
                                <dd className="font-medium text-ink-900">
                                    {investor.emailReminders
                                        ? t('On')
                                        : t('Off')}
                                </dd>
                            </div>
                        )}
                    </dl>
                    <AccountActions investor={investor} can={can} />
                </section>

                <InvitationLink />

                {isAdminAccount ? (
                    <p className="rounded-2xl border border-line bg-card px-5 py-4 text-sm text-ink-700">
                        {t(
                            'Administrators manage REM INVEST: investors, payments, confirmations, projects and news. They do not invest, so there are no payments or allocations here.',
                        )}
                    </p>
                ) : (
                    <>
                        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-start">
                            <BalanceCard balance={balance} />

                            <section
                                aria-labelledby="payments-heading"
                                className="rounded-2xl border border-line bg-card px-5 pb-2"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2 pt-5 pb-2">
                                    <h2
                                        id="payments-heading"
                                        className="font-semibold text-navy-900"
                                    >
                                        {t('Payments')}
                                    </h2>
                                    {can.recordPayments && (
                                        <PaymentDialog
                                            investorId={investor.id}
                                            today={today}
                                        />
                                    )}
                                </div>
                                {payments.length === 0 ? (
                                    <p className="py-4 text-sm text-ink-500">
                                        {t('No payments recorded yet.')}
                                    </p>
                                ) : (
                                    <ul className="divide-y divide-line">
                                        {payments.map((payment) => (
                                            <li
                                                key={payment.id}
                                                className="flex items-center gap-3 py-3"
                                            >
                                                <div className="min-w-0 flex-1">
                                                    <p className="font-medium text-ink-900">
                                                        {formatDate(
                                                            payment.paidOn,
                                                            'short',
                                                        )}
                                                        {payment.reference &&
                                                            ` · ${payment.reference}`}
                                                    </p>
                                                    <p className="text-xs text-ink-500">
                                                        {[
                                                            payment.createdBy &&
                                                                t(
                                                                    'Recorded by :name',
                                                                    {
                                                                        name: payment.createdBy,
                                                                    },
                                                                ),
                                                            payment.note,
                                                        ]
                                                            .filter(Boolean)
                                                            .join(' · ')}
                                                    </p>
                                                </div>
                                                <span className="font-semibold text-ink-900 tabular-nums">
                                                    {formatEUR(
                                                        payment.amountEur,
                                                    )}
                                                </span>
                                                {can.recordPayments && (
                                                    <span className="flex">
                                                        <PaymentDialog
                                                            investorId={
                                                                investor.id
                                                            }
                                                            payment={payment}
                                                            today={today}
                                                        />
                                                        <DeletePaymentButton
                                                            payment={payment}
                                                        />
                                                    </span>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>
                        </div>

                        <section
                            aria-labelledby="allocations-heading"
                            className="overflow-hidden rounded-2xl border border-line bg-card"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
                                <h2
                                    id="allocations-heading"
                                    className="font-semibold text-navy-900"
                                >
                                    {t('Allocations')}
                                </h2>
                                {pendingCount > 1 && (
                                    <Button
                                        type="button"
                                        size="sm"
                                        disabled={confirmAllForm.processing}
                                        onClick={() =>
                                            confirmAllForm.post(
                                                confirmAll(investor.id).url,
                                                { preserveScroll: true },
                                            )
                                        }
                                        className="bg-emerald-700 text-white hover:bg-emerald-800"
                                    >
                                        <Check aria-hidden />
                                        {t('Confirm all (:count)', {
                                            count: pendingCount,
                                        })}
                                    </Button>
                                )}
                            </div>
                            {allocations.length === 0 ? (
                                <p className="px-5 py-4 text-sm text-ink-500">
                                    {t('No allocations yet.')}
                                </p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="stack-table w-full min-w-[720px] text-left text-sm">
                                        <thead className="bg-ivory-50 text-xs text-ink-500">
                                            <tr>
                                                <th className="px-5 py-3">
                                                    {t('Project')}
                                                </th>
                                                <th className="px-5 py-3 text-right">
                                                    {t('Amount')}
                                                </th>
                                                <th className="px-5 py-3">
                                                    {t('Status')}
                                                </th>
                                                <th className="px-5 py-3">
                                                    <span className="sr-only">
                                                        {t('Actions')}
                                                    </span>
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-line">
                                            {allocations.map((allocation) => (
                                                <tr
                                                    key={allocation.id}
                                                    className="align-top"
                                                >
                                                    <td className="px-5 py-3">
                                                        <p className="font-medium text-ink-900">
                                                            {
                                                                allocation.projectName
                                                            }
                                                        </p>
                                                        <p className="text-xs text-ink-500">
                                                            {
                                                                allocation.categoryName
                                                            }{' '}
                                                            ·{' '}
                                                            {formatDate(
                                                                allocation.submittedAt,
                                                                'short',
                                                            )}
                                                        </p>
                                                        {allocation.declineReason && (
                                                            <p className="mt-1 text-xs text-danger-600">
                                                                {t(
                                                                    'Reason: :reason',
                                                                    {
                                                                        reason: allocation.declineReason,
                                                                    },
                                                                )}
                                                            </p>
                                                        )}
                                                    </td>
                                                    <td
                                                        data-label={t('Amount')}
                                                        className="px-5 py-3 text-right font-semibold tabular-nums"
                                                    >
                                                        {formatEUR(
                                                            allocation.amountEur,
                                                        )}
                                                    </td>
                                                    <td
                                                        data-label={t('Status')}
                                                        className="px-5 py-3"
                                                    >
                                                        <div>
                                                            <AllocationStatusChip
                                                                status={
                                                                    allocation.status
                                                                }
                                                            />
                                                            {allocation.decidedBy && (
                                                                <p className="mt-1 text-xs text-ink-500">
                                                                    {
                                                                        allocation.decidedBy
                                                                    }
                                                                </p>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-5 py-3">
                                                        {allocation.status ===
                                                            'pending' && (
                                                            <AllocationActions
                                                                allocation={
                                                                    allocation
                                                                }
                                                            />
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </>
                )}
            </div>
        </>
    );
}

AdminUserShow.layout = {
    titleKey: 'User',
} satisfies PageLayoutProps;
