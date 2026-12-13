import { useForm } from '@inertiajs/react';
import { Check, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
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
import { Label } from '@/components/ui/label';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { confirm, decline } from '@/routes/admin/allocations';

type Target = {
    id: number;
    projectName: string;
    amountEur: number;
    investorName?: string;
};

/**
 * Confirm or decline one pending allocation (task 18). Confirming locks it;
 * declining needs a reason, which the investor sees.
 */
export function AllocationActions({ allocation }: { allocation: Target }) {
    const { t } = useTranslation();
    const { formatEUR } = useFormat();
    const [declining, setDeclining] = useState(false);
    const confirmForm = useForm({});
    const declineForm = useForm({ reason: '' });
    // "allocation": the payments no longer cover it, or REM already decided.
    const confirmErrors: Record<string, string | undefined> =
        confirmForm.errors;

    const submitDecline = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        declineForm.patch(decline(allocation.id).url, {
            preserveScroll: true,
            onSuccess: () => {
                setDeclining(false);
                declineForm.reset();
            },
        });
    };

    return (
        <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
                type="button"
                size="sm"
                disabled={confirmForm.processing}
                onClick={() =>
                    confirmForm.patch(confirm(allocation.id).url, {
                        preserveScroll: true,
                    })
                }
                className="bg-emerald-700 text-white hover:bg-emerald-800"
            >
                <Check aria-hidden />
                {t('Confirm')}
            </Button>

            <Dialog open={declining} onOpenChange={setDeclining}>
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setDeclining(true)}
                >
                    <X aria-hidden />
                    {t('Decline')}
                </Button>
                <DialogContent>
                    <form onSubmit={submitDecline} className="grid gap-4">
                        <DialogHeader>
                            <DialogTitle>
                                {t('Decline this allocation?')}
                            </DialogTitle>
                            <DialogDescription>
                                {[
                                    allocation.investorName,
                                    allocation.projectName,
                                    formatEUR(allocation.amountEur),
                                ]
                                    .filter(Boolean)
                                    .join(' · ')}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-1.5">
                            <Label htmlFor={`reason-${allocation.id}`}>
                                {t('Reason (the investor sees it)')}
                            </Label>
                            <textarea
                                id={`reason-${allocation.id}`}
                                required
                                rows={3}
                                maxLength={1000}
                                value={declineForm.data.reason}
                                onChange={(event) =>
                                    declineForm.setData(
                                        'reason',
                                        event.target.value,
                                    )
                                }
                                className="rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            />
                            <InputError message={declineForm.errors.reason} />
                        </div>
                        <p className="text-sm text-ink-500">
                            {t(
                                'The money becomes unallocated again and the investor is notified.',
                            )}
                        </p>
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button type="button" variant="outline">
                                    {t('Cancel')}
                                </Button>
                            </DialogClose>
                            <Button
                                type="submit"
                                variant="destructive"
                                disabled={
                                    declineForm.processing ||
                                    declineForm.data.reason.trim() === ''
                                }
                            >
                                {t('Decline')}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {confirmErrors.allocation && (
                <p className="w-full text-right text-xs text-danger-600">
                    {confirmErrors.allocation}
                </p>
            )}
        </div>
    );
}
