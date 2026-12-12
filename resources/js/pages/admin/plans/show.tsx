import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, ClipboardCheck } from 'lucide-react';
import type { FormEvent } from 'react';
import { PlanStatusChip } from '@/components/shared/plan-status-chip';
import { Button } from '@/components/ui/button';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import {
    index as plansIndex,
    review as reviewPlan,
} from '@/routes/admin/plans';
import type { PageLayoutProps } from '@/types';

type PlanDetail = {
    id: number;
    investor: { name: string; email: string };
    capitalEur: number;
    status: 'draft' | 'submitted' | 'reviewed';
    allocations: {
        category: string;
        percent: number;
        amountEur: number;
        historicalReturnPct: number | null;
    }[];
    weightedReturnPct: number | null;
    submittedAt: string | null;
    reviewedAt: string | null;
    adminNote: string | null;
};

export default function AdminPlanShow({
    plan,
    canReview,
}: {
    plan: PlanDetail;
    canReview: boolean;
}) {
    const { t } = useTranslation();
    const { formatDate, formatEUR, formatPercent } = useFormat();
    const form = useForm({ admin_note: plan.adminNote ?? '' });

    const submitReview = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.patch(reviewPlan(plan.id).url(), { preserveScroll: true });
    };

    return (
        <>
            <Head title={`${t('Plan review')} · ${plan.investor.name}`} />
            <div className="grid gap-5">
                <Link
                    href={plansIndex()}
                    className="text-ink-600 inline-flex w-fit items-center gap-2 text-sm font-medium hover:text-navy-900"
                >
                    <ArrowLeft aria-hidden className="size-4" />
                    {t('Back to plans')}
                </Link>

                <section className="grid gap-4 rounded-xl border border-line bg-card p-5 md:grid-cols-2">
                    <div>
                        <p className="text-sm text-ink-500">{t('Investor')}</p>
                        <h2 className="mt-1 text-lg font-semibold text-navy-900">
                            {plan.investor.name}
                        </h2>
                        <p className="text-sm text-ink-500">
                            {plan.investor.email}
                        </p>
                    </div>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <p className="text-sm text-ink-500">
                                {t('Capital')}
                            </p>
                            <p className="mt-1 text-xl font-semibold text-navy-900">
                                {formatEUR(plan.capitalEur)}
                            </p>
                        </div>
                        <PlanStatusChip status={plan.status} />
                    </div>
                    <div>
                        <p className="text-sm text-ink-500">{t('Submitted')}</p>
                        <p className="mt-1 font-medium">
                            {plan.submittedAt
                                ? formatDate(plan.submittedAt, 'long')
                                : '—'}
                        </p>
                    </div>
                    {plan.reviewedAt && (
                        <div>
                            <p className="text-sm text-ink-500">
                                {t('Reviewed')}
                            </p>
                            <p className="mt-1 font-medium">
                                {formatDate(plan.reviewedAt, 'long')}
                            </p>
                        </div>
                    )}
                </section>

                <section className="overflow-hidden rounded-xl border border-line bg-card">
                    <div className="border-b border-line px-5 py-4">
                        <h2 className="font-semibold text-navy-900">
                            {t('Allocation breakdown')}
                        </h2>
                    </div>
                    {plan.allocations.length === 0 ? (
                        <p className="p-5 text-sm text-ink-500">
                            {t('This plan has no allocations yet.')}
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[540px] text-left text-sm">
                                <thead className="bg-ivory-50 text-xs text-ink-500">
                                    <tr>
                                        <th className="px-5 py-3">
                                            {t('Category')}
                                        </th>
                                        <th className="px-5 py-3">
                                            {t('Allocation')}
                                        </th>
                                        <th className="px-5 py-3">
                                            {t('Amount')}
                                        </th>
                                        <th className="px-5 py-3">
                                            {t('Historical return')}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line">
                                    {plan.allocations.map((allocation) => (
                                        <tr key={allocation.category}>
                                            <td className="px-5 py-3 font-medium">
                                                {allocation.category}
                                            </td>
                                            <td className="px-5 py-3">
                                                {formatPercent(
                                                    allocation.percent,
                                                    {
                                                        signed: false,
                                                    },
                                                )}
                                            </td>
                                            <td className="px-5 py-3">
                                                {formatEUR(
                                                    allocation.amountEur,
                                                )}
                                            </td>
                                            <td className="px-5 py-3">
                                                {formatPercent(
                                                    allocation.historicalReturnPct,
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot className="border-t border-line bg-ivory-50">
                                    <tr>
                                        <th
                                            colSpan={2}
                                            className="px-5 py-3 text-left"
                                        >
                                            {t('Weighted historical return')}
                                        </th>
                                        <td
                                            colSpan={2}
                                            className="px-5 py-3 font-semibold text-navy-900"
                                        >
                                            {formatPercent(
                                                plan.weightedReturnPct,
                                            )}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    )}
                </section>

                {plan.adminNote && (
                    <section className="rounded-xl border border-line bg-card p-5">
                        <h2 className="font-semibold text-navy-900">
                            {t('Internal note')}
                        </h2>
                        <p className="mt-2 text-sm whitespace-pre-wrap text-ink-700">
                            {plan.adminNote}
                        </p>
                    </section>
                )}

                {canReview && (
                    <form
                        onSubmit={submitReview}
                        className="grid gap-3 rounded-xl border border-line bg-card p-5"
                    >
                        <div>
                            <h2 className="font-semibold text-navy-900">
                                {t('Mark as reviewed')}
                            </h2>
                            <p className="mt-1 text-sm text-ink-500">
                                {t(
                                    'This note is internal and only visible to REM staff.',
                                )}
                            </p>
                        </div>
                        <label
                            htmlFor="admin-note"
                            className="text-sm font-medium text-ink-700"
                        >
                            {t('Internal note (optional)')}
                        </label>
                        <textarea
                            id="admin-note"
                            value={form.data.admin_note}
                            onChange={(event) =>
                                form.setData('admin_note', event.target.value)
                            }
                            maxLength={5000}
                            rows={4}
                            className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        />
                        {form.errors.admin_note && (
                            <p className="text-sm text-danger-600">
                                {form.errors.admin_note}
                            </p>
                        )}
                        <Button
                            type="submit"
                            disabled={form.processing}
                            className="w-fit bg-navy-900 text-white hover:bg-navy-800"
                        >
                            <ClipboardCheck aria-hidden />
                            {t('Mark as reviewed')}
                        </Button>
                    </form>
                )}
            </div>
        </>
    );
}

AdminPlanShow.layout = {
    titleKey: 'Plan review',
} satisfies PageLayoutProps;
