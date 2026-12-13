import { Link, useForm } from '@inertiajs/react';
import { Pencil, Undo2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { AllocationStatusChip } from '@/components/investments/allocation-status-chip';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useFormat } from '@/hooks/use-format';
import { amountInputValue, parseAmount } from '@/lib/amount';
import { useTranslation } from '@/lib/i18n';
import { update, withdraw } from '@/routes/investments/allocations';
import { show as projectShow } from '@/routes/projects';
import type { InvestorAllocation } from '@/types/investments';

/** Change the amount of a pending allocation (up to amount + unallocated). */
function ChangeAmountDialog({
    allocation,
    unallocatedEur,
}: {
    allocation: InvestorAllocation;
    unallocatedEur: number;
}) {
    const { t, locale } = useTranslation();
    const { formatEUR } = useFormat();
    const [open, setOpen] = useState(false);
    const [text, setText] = useState(amountInputValue(allocation.amountEur));
    const form = useForm<{ amount_eur: number | null }>({
        amount_eur: allocation.amountEur,
    });
    const max = allocation.amountEur + unallocatedEur;
    const amount = parseAmount(text, locale);
    const tooHigh = amount !== null && amount > max;

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.transform(() => ({ amount_eur: amount }));
        form.patch(update(allocation.id).url, {
            preserveScroll: true,
            onSuccess: () => setOpen(false),
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-champagne-700 hover:bg-champagne-100 hover:text-champagne-700"
                onClick={() => setOpen(true)}
            >
                <Pencil aria-hidden />
                {t('Change')}
            </Button>
            <DialogContent>
                <form onSubmit={submit} className="grid gap-4">
                    <DialogHeader>
                        <DialogTitle>{t('Change the amount')}</DialogTitle>
                        <DialogDescription>
                            {allocation.projectName} ·{' '}
                            {t('You can allocate up to :amount here.', {
                                amount: formatEUR(max),
                            })}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-1.5">
                        <Label htmlFor={`amount-${allocation.id}`}>
                            {t('Amount (€)')}
                        </Label>
                        <Input
                            id={`amount-${allocation.id}`}
                            inputMode="decimal"
                            autoComplete="off"
                            value={text}
                            onChange={(event) => setText(event.target.value)}
                            aria-invalid={tooHigh || undefined}
                        />
                        {tooHigh && (
                            <p className="text-sm text-danger-600">
                                {t('You can allocate at most :amount.', {
                                    amount: formatEUR(max),
                                })}
                            </p>
                        )}
                        <InputError message={form.errors.amount_eur} />
                    </div>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="outline">
                                {t('Cancel')}
                            </Button>
                        </DialogClose>
                        <Button
                            type="submit"
                            disabled={
                                form.processing ||
                                amount === null ||
                                amount < 1 ||
                                tooHigh
                            }
                        >
                            {t('Save')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

/** Take a pending allocation back before REM decides. */
function WithdrawDialog({ allocation }: { allocation: InvestorAllocation }) {
    const { t } = useTranslation();
    const { formatEUR } = useFormat();
    const [open, setOpen] = useState(false);
    const form = useForm({});

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-ink-700"
                onClick={() => setOpen(true)}
            >
                <Undo2 aria-hidden />
                {t('Withdraw')}
            </Button>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t('Withdraw this allocation?')}</DialogTitle>
                    <DialogDescription>
                        {t(
                            ':amount for :project goes back to your unallocated money.',
                            {
                                amount: formatEUR(allocation.amountEur),
                                project: allocation.projectName,
                            },
                        )}
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="outline">
                            {t('Keep it')}
                        </Button>
                    </DialogClose>
                    <Button
                        type="button"
                        variant="destructive"
                        disabled={form.processing}
                        onClick={() =>
                            form.post(withdraw(allocation.id).url, {
                                preserveScroll: true,
                                onSuccess: () => setOpen(false),
                            })
                        }
                    >
                        {t('Withdraw')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

/**
 * Figma "Allocation row" list (task 18). Pending rows can be changed or
 * withdrawn; confirmed rows are locked; declined rows show REM's reason.
 */
export function AllocationList({
    allocations,
    unallocatedEur,
}: {
    allocations: InvestorAllocation[];
    unallocatedEur: number;
}) {
    const { t } = useTranslation();
    const { formatEUR, formatDate } = useFormat();

    return (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-card px-5">
            {allocations.map((allocation) => {
                const date =
                    allocation.status === 'pending'
                        ? allocation.submittedAt
                        : allocation.decidedAt;
                const when =
                    allocation.status === 'confirmed'
                        ? t('confirmed on :date', {
                              date: formatDate(date, 'short'),
                          })
                        : allocation.status === 'pending'
                          ? t('sent on :date', {
                                date: formatDate(date, 'short'),
                            })
                          : formatDate(date, 'short');

                return (
                    <li
                        key={allocation.id}
                        className="flex flex-wrap items-start gap-x-3 gap-y-2 py-4"
                    >
                        <div className="min-w-0 flex-1">
                            <Link
                                href={projectShow(allocation.projectSlug)}
                                className="font-semibold text-ink-900 hover:text-champagne-700 focus-visible:underline focus-visible:outline-none"
                            >
                                {allocation.projectName}
                            </Link>
                            <p className="mt-0.5 text-xs text-ink-500">
                                {allocation.categoryName} · {when}
                            </p>
                            {allocation.status === 'declined' &&
                                allocation.declineReason && (
                                    <p className="mt-1 text-xs text-danger-600">
                                        {t('Reason: :reason', {
                                            reason: allocation.declineReason,
                                        })}
                                    </p>
                                )}
                            {allocation.status === 'pending' && (
                                <div className="mt-1 -ml-2 flex flex-wrap gap-1">
                                    <ChangeAmountDialog
                                        allocation={allocation}
                                        unallocatedEur={unallocatedEur}
                                    />
                                    <WithdrawDialog allocation={allocation} />
                                </div>
                            )}
                        </div>
                        <div className="flex flex-col items-end gap-1.5">
                            <span
                                className={
                                    allocation.status === 'declined'
                                        ? 'font-semibold text-ink-400 tabular-nums line-through'
                                        : 'font-semibold text-ink-900 tabular-nums'
                                }
                            >
                                {formatEUR(allocation.amountEur)}
                            </span>
                            <AllocationStatusChip status={allocation.status} />
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}
