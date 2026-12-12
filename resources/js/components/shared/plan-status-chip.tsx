import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';

/** Matches App\Enums\PlanStatus on the server. */
export type PlanStatus = 'draft' | 'submitted' | 'reviewed';

/** English source text; the Macedonian is in lang/mk.json. */
const labels: Record<PlanStatus, string> = {
    draft: 'Draft',
    submitted: 'Submitted for review',
    reviewed: 'Reviewed by REM',
};

const styles: Record<PlanStatus, { chip: string; dot: string }> = {
    draft: { chip: 'bg-ivory-200 text-ink-700', dot: 'bg-ink-400' },
    submitted: {
        chip: 'bg-champagne-100 text-champagne-700',
        dot: 'bg-champagne-500',
    },
    reviewed: {
        chip: 'bg-emerald-100 text-emerald-700',
        dot: 'bg-emerald-600',
    },
};

/**
 * Status of an investment plan (Figma "Plan status chip"):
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
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
                styles[status].chip,
                className,
            )}
        >
            <span
                aria-hidden
                className={cn('size-1.5 rounded-full', styles[status].dot)}
            />
            {t(labels[status])}
        </span>
    );
}
