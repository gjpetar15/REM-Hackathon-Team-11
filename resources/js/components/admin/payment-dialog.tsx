import { useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { AdminFormField } from '@/components/admin/form-field';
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
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { destroy, store, update } from '@/routes/admin/payments';
import type { AdminPayment } from '@/types/investments';

type PaymentForm = {
    amount_eur: string;
    paid_on: string;
    reference: string;
    note: string;
};

/**
 * Record a new payment (investorId) or correct an existing one (payment),
 * task 18. Lowering a payment below what the investor already allocated is
 * refused by the server.
 */
export function PaymentDialog({
    investorId,
    payment,
    today,
}: {
    investorId: number;
    payment?: AdminPayment;
    today: string;
}) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const form = useForm<PaymentForm>({
        amount_eur: payment ? String(payment.amountEur) : '',
        paid_on: payment?.paidOn ?? today,
        reference: payment?.reference ?? '',
        note: payment?.note ?? '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                setOpen(false);

                if (!payment) {
                    form.reset();
                }
            },
        };

        if (payment) {
            form.put(update(payment.id).url, options);
        } else {
            form.post(store(investorId).url, options);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            {payment ? (
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setOpen(true)}
                >
                    <Pencil aria-hidden />
                    <span className="sr-only">{t('Edit payment')}</span>
                </Button>
            ) : (
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setOpen(true)}
                >
                    <Plus aria-hidden />
                    {t('Record a payment')}
                </Button>
            )}
            <DialogContent>
                <form onSubmit={submit} className="grid gap-4">
                    <DialogHeader>
                        <DialogTitle>
                            {payment
                                ? t('Edit payment')
                                : t('Record a payment')}
                        </DialogTitle>
                        <DialogDescription>
                            {t(
                                'The investor sees the amount, date and reference, never the note.',
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <AdminFormField
                            id="payment-amount"
                            label={t('Amount paid (€)')}
                            error={form.errors.amount_eur}
                        >
                            <Input
                                id="payment-amount"
                                type="number"
                                min="1"
                                step="0.01"
                                required
                                inputMode="decimal"
                                value={form.data.amount_eur}
                                onChange={(event) =>
                                    form.setData(
                                        'amount_eur',
                                        event.target.value,
                                    )
                                }
                            />
                        </AdminFormField>
                        <AdminFormField
                            id="payment-date"
                            label={t('Payment date')}
                            error={form.errors.paid_on}
                        >
                            <Input
                                id="payment-date"
                                type="date"
                                required
                                max={today}
                                value={form.data.paid_on}
                                onChange={(event) =>
                                    form.setData('paid_on', event.target.value)
                                }
                            />
                        </AdminFormField>
                    </div>
                    <AdminFormField
                        id="payment-reference"
                        label={t('Bank reference (optional)')}
                        error={form.errors.reference}
                    >
                        <Input
                            id="payment-reference"
                            value={form.data.reference}
                            onChange={(event) =>
                                form.setData('reference', event.target.value)
                            }
                        />
                    </AdminFormField>
                    <AdminFormField
                        id="payment-note"
                        label={t('Internal note (optional)')}
                        error={form.errors.note}
                    >
                        <textarea
                            id="payment-note"
                            rows={2}
                            maxLength={2000}
                            value={form.data.note}
                            onChange={(event) =>
                                form.setData('note', event.target.value)
                            }
                            className="rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        />
                    </AdminFormField>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="outline">
                                {t('Cancel')}
                            </Button>
                        </DialogClose>
                        <Button type="submit" disabled={form.processing}>
                            {payment ? t('Save') : t('Record payment')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

/** Delete a payment recorded by mistake. */
export function DeletePaymentButton({ payment }: { payment: AdminPayment }) {
    const { t } = useTranslation();
    const { formatEUR, formatDate } = useFormat();
    const [open, setOpen] = useState(false);
    const form = useForm({});
    // The server answers with "amount_eur" when the payments would no longer cover the allocations.
    const errors: Record<string, string | undefined> = form.errors;
    const error = Object.values(errors)[0];

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setOpen(true)}
                className="text-danger-600 hover:bg-danger-100 hover:text-danger-600"
            >
                <Trash2 aria-hidden />
                <span className="sr-only">{t('Delete payment')}</span>
            </Button>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t('Delete this payment?')}</DialogTitle>
                    <DialogDescription>
                        {formatEUR(payment.amountEur)} ·{' '}
                        {formatDate(payment.paidOn, 'short')}
                    </DialogDescription>
                </DialogHeader>
                {error && <p className="text-sm text-danger-600">{error}</p>}
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="outline">
                            {t('Cancel')}
                        </Button>
                    </DialogClose>
                    <Button
                        type="button"
                        variant="destructive"
                        disabled={form.processing}
                        onClick={() =>
                            form.delete(destroy(payment.id).url, {
                                preserveScroll: true,
                                onSuccess: () => setOpen(false),
                            })
                        }
                    >
                        {t('Delete')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
