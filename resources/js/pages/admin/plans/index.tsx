import { Head, Link, router } from '@inertiajs/react';
import { ClipboardCheck } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { PlanStatusChip } from '@/components/shared/plan-status-chip';
import {
    AdminPagination,
    type AdminPaginator,
} from '@/components/admin/pagination';
import { Button } from '@/components/ui/button';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { index as plansIndex, show as showPlan } from '@/routes/admin/plans';
import type { PageLayoutProps } from '@/types';

type PlanRow = {
    id: number;
    investor: string;
    email: string;
    capitalEur: number;
    status: 'draft' | 'submitted' | 'reviewed';
    submittedAt: string | null;
};

type Props = {
    plans: AdminPaginator<PlanRow>;
    filters: { status: PlanRow['status'] };
};

export default function AdminPlansIndex({ plans, filters }: Props) {
    const { t } = useTranslation();
    const { formatDate, formatEUR } = useFormat();

    const filterByStatus = (status: string) =>
        router.get(
            plansIndex.url(),
            { status: status || undefined },
            { preserveScroll: true, preserveState: true, replace: true },
        );

    return (
        <>
            <Head title={t('Plan reviews')} />
            <section className="grid gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-ink-500">
                        {t('Review investor allocation plans.')}
                    </p>
                    <label className="flex items-center gap-2 text-sm">
                        <span className="text-ink-500">
                            {t('Filter by status')}
                        </span>
                        <select
                            value={filters.status}
                            onChange={(event) =>
                                filterByStatus(event.target.value)
                            }
                            className="h-9 rounded-md border border-input bg-background px-3"
                        >
                            <option value="draft">{t('Draft')}</option>
                            <option value="submitted">{t('Submitted')}</option>
                            <option value="reviewed">{t('Reviewed')}</option>
                        </select>
                    </label>
                </div>

                {plans.data.length === 0 ? (
                    <EmptyState
                        icon={ClipboardCheck}
                        title={t('No plans in this status')}
                        description={t(
                            'Plans will appear here as investors save or submit them.',
                        )}
                    />
                ) : (
                    <>
                        <div className="overflow-x-auto rounded-xl border border-line bg-card">
                            <table className="w-full min-w-[700px] text-left text-sm">
                                <thead className="border-b border-line bg-ivory-50 text-xs font-semibold tracking-wide text-ink-500 uppercase">
                                    <tr>
                                        <th className="px-4 py-3">
                                            {t('Investor')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Capital')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Plan status')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Submitted')}
                                        </th>
                                        <th className="px-4 py-3">
                                            <span className="sr-only">
                                                {t('Actions')}
                                            </span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line">
                                    {plans.data.map((plan) => (
                                        <tr key={plan.id}>
                                            <td className="px-4 py-4">
                                                <p className="font-medium text-navy-900">
                                                    {plan.investor}
                                                </p>
                                                <p className="text-ink-500">
                                                    {plan.email}
                                                </p>
                                            </td>
                                            <td className="px-4 py-4 font-medium whitespace-nowrap">
                                                {formatEUR(plan.capitalEur)}
                                            </td>
                                            <td className="px-4 py-4">
                                                <PlanStatusChip
                                                    status={plan.status}
                                                />
                                            </td>
                                            <td className="text-ink-600 px-4 py-4 whitespace-nowrap">
                                                {plan.submittedAt
                                                    ? formatDate(
                                                          plan.submittedAt,
                                                          'short',
                                                      )
                                                    : '—'}
                                            </td>
                                            <td className="px-4 py-4 text-right">
                                                <Button
                                                    asChild
                                                    size="sm"
                                                    variant="outline"
                                                >
                                                    <Link
                                                        href={showPlan(plan.id)}
                                                    >
                                                        {t(
                                                            plan.status ===
                                                                'submitted'
                                                                ? 'Review plan'
                                                                : 'View plan',
                                                        )}
                                                    </Link>
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <AdminPagination paginator={plans} />
                    </>
                )}
            </section>
        </>
    );
}

AdminPlansIndex.layout = {
    titleKey: 'Plan reviews',
} satisfies PageLayoutProps;
