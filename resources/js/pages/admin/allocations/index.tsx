import { Head, Link, router } from '@inertiajs/react';
import { ClipboardCheck } from 'lucide-react';
import { AllocationActions } from '@/components/admin/allocation-actions';
import {
    AdminPagination,
    type AdminPaginator,
} from '@/components/admin/pagination';
import { AllocationStatusChip } from '@/components/investments/allocation-status-chip';
import { EmptyState } from '@/components/shared/empty-state';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { index as allocationsIndex } from '@/routes/admin/allocations';
import { show as userShow } from '@/routes/admin/users';
import type { PageLayoutProps } from '@/types';
import type { AdminAllocation, AllocationStatus } from '@/types/investments';

type Props = {
    allocations: AdminPaginator<AdminAllocation>;
    filters: { status: AllocationStatus };
    counts: Partial<Record<AllocationStatus, number>>;
};

const tabs: { value: AllocationStatus; labelKey: string }[] = [
    { value: 'pending', labelKey: 'Waiting for REM' },
    { value: 'confirmed', labelKey: 'Confirmed' },
    { value: 'declined', labelKey: 'Declined' },
    { value: 'withdrawn', labelKey: 'Withdrawn' },
];

/**
 * Admin → Confirmations (task 18, Figma 18.10): allocations waiting for
 * REM, oldest first. Confirming locks an allocation for good; declining
 * returns the money to the investor with a reason.
 */
export default function AdminAllocationsIndex({
    allocations,
    filters,
    counts,
}: Props) {
    const { t } = useTranslation();
    const { formatDate, formatEUR } = useFormat();
    const pending = filters.status === 'pending';

    return (
        <>
            <Head title={t('Confirmations')} />
            <section className="grid gap-4">
                <p className="text-sm text-ink-500">
                    {t(
                        'Investors send allocations to REM. A confirmed allocation is locked and can no longer be moved by the investor.',
                    )}
                </p>

                <div
                    className="flex flex-wrap gap-2"
                    role="group"
                    aria-label={t('Filter by status')}
                >
                    {tabs.map((tab) => {
                        const active = filters.status === tab.value;

                        return (
                            <button
                                key={tab.value}
                                type="button"
                                aria-pressed={active}
                                onClick={() =>
                                    router.get(
                                        allocationsIndex.url(),
                                        { status: tab.value },
                                        {
                                            preserveScroll: true,
                                            preserveState: true,
                                            replace: true,
                                        },
                                    )
                                }
                                className={cn(
                                    'min-h-9 rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                    active
                                        ? 'border-navy-900 bg-navy-900 text-ivory-50'
                                        : 'border-line bg-card text-ink-700 hover:border-line-strong',
                                )}
                            >
                                {t(tab.labelKey)} · {counts[tab.value] ?? 0}
                            </button>
                        );
                    })}
                </div>

                {allocations.data.length === 0 ? (
                    <EmptyState
                        icon={ClipboardCheck}
                        title={
                            pending
                                ? t('Nothing is waiting for confirmation.')
                                : t('No allocations here yet.')
                        }
                        className="rounded-2xl border border-line bg-card"
                    />
                ) : (
                    <>
                        <div className="overflow-x-auto rounded-xl border border-line bg-card">
                            <table className="stack-table w-full min-w-[880px] text-left text-sm">
                                <thead className="border-b border-line bg-ivory-50 text-xs font-semibold tracking-wide text-ink-500 uppercase">
                                    <tr>
                                        <th className="px-4 py-3">
                                            {t('Investor')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Project')}
                                        </th>
                                        <th className="px-4 py-3 text-right">
                                            {t('Amount')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {pending ? t('Sent') : t('Decided')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {pending ? (
                                                <span className="sr-only">
                                                    {t('Actions')}
                                                </span>
                                            ) : (
                                                t('Status')
                                            )}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line">
                                    {allocations.data.map((allocation) => (
                                        <tr
                                            key={allocation.id}
                                            className="align-top"
                                        >
                                            <td className="px-4 py-3.5">
                                                {allocation.investor && (
                                                    <>
                                                        <Link
                                                            href={userShow(
                                                                allocation
                                                                    .investor
                                                                    .id,
                                                            )}
                                                            className="font-medium text-navy-900 hover:underline"
                                                        >
                                                            {
                                                                allocation
                                                                    .investor
                                                                    .name
                                                            }
                                                        </Link>
                                                        <p className="text-ink-500">
                                                            {
                                                                allocation
                                                                    .investor
                                                                    .email
                                                            }
                                                        </p>
                                                    </>
                                                )}
                                            </td>
                                            <td
                                                data-label={t('Project')}
                                                className="px-4 py-3.5"
                                            >
                                                <div>
                                                    <p className="font-medium text-ink-900">
                                                        {allocation.projectName}
                                                    </p>
                                                    <p className="text-xs text-ink-500">
                                                        {
                                                            allocation.categoryName
                                                        }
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
                                                </div>
                                            </td>
                                            <td
                                                data-label={t('Amount')}
                                                className="px-4 py-3.5 text-right font-semibold tabular-nums"
                                            >
                                                {formatEUR(
                                                    allocation.amountEur,
                                                )}
                                            </td>
                                            <td
                                                data-label={
                                                    pending
                                                        ? t('Sent')
                                                        : t('Decided')
                                                }
                                                className="px-4 py-3.5 whitespace-nowrap text-ink-700"
                                            >
                                                <div>
                                                    {formatDate(
                                                        pending
                                                            ? allocation.submittedAt
                                                            : allocation.decidedAt,
                                                        'short',
                                                    )}
                                                    {!pending &&
                                                        allocation.decidedBy && (
                                                            <p className="text-xs text-ink-500">
                                                                {
                                                                    allocation.decidedBy
                                                                }
                                                            </p>
                                                        )}
                                                </div>
                                            </td>
                                            <td
                                                data-label={
                                                    pending
                                                        ? undefined
                                                        : t('Status')
                                                }
                                                className="px-4 py-3.5"
                                            >
                                                {pending ? (
                                                    <AllocationActions
                                                        allocation={{
                                                            ...allocation,
                                                            investorName:
                                                                allocation
                                                                    .investor
                                                                    ?.name,
                                                        }}
                                                    />
                                                ) : (
                                                    <AllocationStatusChip
                                                        status={
                                                            allocation.status
                                                        }
                                                    />
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <AdminPagination paginator={allocations} />
                    </>
                )}
            </section>
        </>
    );
}

AdminAllocationsIndex.layout = {
    titleKey: 'Confirmations',
} satisfies PageLayoutProps;
