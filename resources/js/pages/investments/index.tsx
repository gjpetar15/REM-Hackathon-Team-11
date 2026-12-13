import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Lock, Wallet } from 'lucide-react';
import { AllocationList } from '@/components/investments/allocation-list';
import { BalanceCard } from '@/components/investments/balance-card';
import { ReminderBanner } from '@/components/investments/reminder-banner';
import { Disclaimer } from '@/components/shared/disclaimer';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { allocate } from '@/routes/investments';
import type { PageLayoutProps } from '@/types';
import type {
    Balance,
    InvestorAllocation,
    InvestorPayment,
} from '@/types/investments';

type Props = {
    balance: Balance;
    allocations: InvestorAllocation[];
    payments: InvestorPayment[];
};

/** "How allocations work": the three steps, beside the balance on desktop. */
function HowItWorks() {
    const { t } = useTranslation();
    const steps = [
        t('REM records your payment.'),
        t('You choose the projects and amounts, and send them to REM.'),
        t('REM confirms each allocation. Confirmed allocations are locked.'),
    ];

    return (
        <section
            aria-labelledby="how-heading"
            className="rounded-2xl border border-line bg-card p-5 md:p-6"
        >
            <h2 id="how-heading" className="font-semibold text-navy-900">
                {t('How allocations work')}
            </h2>
            <ol className="mt-3 grid gap-3">
                {steps.map((step, index) => (
                    <li key={step} className="flex gap-3 text-sm text-ink-700">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-ivory-100 text-xs font-semibold text-champagne-700">
                            {index + 1}
                        </span>
                        {step}
                    </li>
                ))}
            </ol>
        </section>
    );
}

function Payments({
    payments,
    total,
}: {
    payments: InvestorPayment[];
    total: number;
}) {
    const { t } = useTranslation();
    const { formatEUR, formatDate } = useFormat();

    if (payments.length === 0) {
        return (
            <p className="rounded-2xl border border-line bg-card p-5 text-sm text-ink-500">
                {t('REM has not recorded a payment yet.')}
            </p>
        );
    }

    return (
        <div className="rounded-2xl border border-line bg-card px-5">
            <ul className="divide-y divide-line">
                {payments.map((payment) => (
                    <li
                        key={payment.id}
                        className="flex items-center gap-3 py-3.5"
                    >
                        <div className="min-w-0 flex-1">
                            <p className="font-medium text-ink-900">
                                {formatDate(payment.paidOn, 'short')}
                            </p>
                            {payment.reference && (
                                <p className="text-xs text-ink-500">
                                    {t('Reference: :reference', {
                                        reference: payment.reference,
                                    })}
                                </p>
                            )}
                        </div>
                        <span className="font-semibold text-ink-900 tabular-nums">
                            {formatEUR(payment.amountEur)}
                        </span>
                    </li>
                ))}
            </ul>
            <div className="flex items-center justify-between border-t border-line py-3.5 text-sm">
                <span className="font-medium text-ink-700">
                    {t('Total paid in')}
                </span>
                <span className="font-semibold text-navy-900 tabular-nums">
                    {formatEUR(total)}
                </span>
            </div>
        </div>
    );
}

/**
 * My Investments (task 18, Figma 18.4): the balance REM recorded, the
 * allocations with their status, the payments, and the way into the
 * allocation screen. Confirmed allocations are locked.
 */
export default function InvestmentsIndex({
    balance,
    allocations,
    payments,
}: Props) {
    const { t } = useTranslation();
    const { formatEUR } = useFormat();
    const canAllocate = balance.unallocatedEur > 0;

    return (
        <>
            <Head title={t('My investments')} />

            <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:gap-6">
                <ReminderBanner unallocatedEur={balance.unallocatedEur} />

                <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
                    <BalanceCard balance={balance} />
                    <HowItWorks />
                </div>

                <section
                    aria-labelledby="allocations-heading"
                    className="grid gap-3"
                >
                    <h2
                        id="allocations-heading"
                        className="text-lg font-semibold text-navy-900"
                    >
                        {t('My allocations')}
                    </h2>
                    {allocations.length === 0 ? (
                        <EmptyState
                            icon={Wallet}
                            title={t("You haven't allocated any money yet.")}
                            description={
                                canAllocate
                                    ? t(
                                          'Choose a category, pick projects and send your allocation to REM.',
                                      )
                                    : t(
                                          'Once REM records your payment, you can allocate it here.',
                                      )
                            }
                            className="rounded-2xl border border-line bg-card"
                        />
                    ) : (
                        <>
                            <AllocationList
                                allocations={allocations}
                                unallocatedEur={balance.unallocatedEur}
                            />
                            <p className="flex gap-2.5 rounded-xl bg-ivory-100 px-4 py-3 text-xs text-ink-700">
                                <Lock
                                    aria-hidden
                                    className="mt-0.5 size-3.5 shrink-0"
                                />
                                {t(
                                    'Confirmed allocations are locked and can no longer be moved. While they wait for REM, you can change or withdraw them.',
                                )}
                            </p>
                        </>
                    )}
                </section>

                <section
                    aria-labelledby="payments-heading"
                    className="grid gap-3"
                >
                    <h2
                        id="payments-heading"
                        className="text-lg font-semibold text-navy-900"
                    >
                        {t('Payments')}
                    </h2>
                    <Payments payments={payments} total={balance.paidEur} />
                </section>

                {canAllocate && (
                    <Button
                        asChild
                        size="lg"
                        className="min-h-12 w-full sm:w-auto sm:justify-self-start"
                    >
                        <Link href={allocate()}>
                            {t('Allocate :amount', {
                                amount: formatEUR(balance.unallocatedEur),
                            })}
                            <ArrowRight aria-hidden />
                        </Link>
                    </Button>
                )}

                <Disclaimer className="rounded-xl bg-ivory-100 px-4 py-3">
                    {t(
                        'Payments are recorded by REM. No payments are made through the portal.',
                    )}
                </Disclaimer>
            </div>
        </>
    );
}

InvestmentsIndex.layout = {
    titleKey: 'My investments',
} satisfies PageLayoutProps;
