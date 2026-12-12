import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { PlanStatus } from '@/types/dashboard';

const labels: Record<PlanStatus, string> = {
    draft: 'Draft',
    submitted: 'Submitted for review',
    reviewed: 'Reviewed',
};

const styles: Record<PlanStatus, string> = {
    draft: 'bg-ivory-200 text-ink-700',
    submitted: 'bg-champagne-100 text-champagne-700',
    reviewed: 'bg-navy-100 text-navy-800',
};

const dots: Record<PlanStatus, string> = {
    draft: 'bg-ink-400',
    submitted: 'bg-champagne-500',
    reviewed: 'bg-navy-700',
};

/**
 * Status of an investment plan (Figma component "Plan status chip").
 *
 *   <PlanStatusChip status={plan.status} />
 */
export function PlanStatusChip({
    status,
    className,
}: {
    status: PlanStatus;
    className?: string;
}) {
    const { t } = useTranslation();

    return (
        <span
            data-plan-status={status}
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap',
                styles[status],
                className,
            )}
        >
            <span
                aria-hidden
                className={cn('size-1.5 rounded-full', dots[status])}
            />
            {t(labels[status])}
        </span>
    );
}
