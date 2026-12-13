import { Lock } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { AllocationStatus } from '@/types/investments';

const labels: Record<AllocationStatus, string> = {
    pending: 'Waiting for REM',
    confirmed: 'Confirmed',
    declined: 'Declined',
    withdrawn: 'Withdrawn',
};

const styles: Record<AllocationStatus, string> = {
    pending: 'bg-warning-100 text-champagne-700',
    confirmed: 'bg-emerald-100 text-emerald-700',
    declined: 'bg-danger-100 text-danger-600',
    withdrawn: 'bg-ivory-200 text-ink-700',
};

const dots: Partial<Record<AllocationStatus, string>> = {
    pending: 'bg-warning-600',
    declined: 'bg-danger-600',
    withdrawn: 'bg-ink-400',
};

/**
 * Figma "Allocation status chip" (task 18). Confirmed allocations carry a
 * lock: REM confirmed them and the money can no longer be moved.
 */
export function AllocationStatusChip({
    status,
    className,
}: {
    status: AllocationStatus;
    className?: string;
}) {
    const { t } = useTranslation();

    return (
        <span
            className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap',
                styles[status],
                className,
            )}
        >
            {status === 'confirmed' ? (
                <Lock aria-hidden className="size-3" />
            ) : (
                <span
                    aria-hidden
                    className={cn('size-1.5 rounded-full', dots[status])}
                />
            )}
            {t(labels[status])}
        </span>
    );
}
