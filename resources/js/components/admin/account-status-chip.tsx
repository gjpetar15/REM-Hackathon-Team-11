import type { AccountStatus } from '@/types/auth';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';

// Task 18: "pending" now means invited, not accepted yet.
const labels: Record<AccountStatus, string> = {
    pending: 'Invited',
    approved: 'Active',
    rejected: 'Rejected',
    deactivated: 'Deactivated',
};

const styles: Record<AccountStatus, string> = {
    pending: 'bg-champagne-100 text-champagne-700',
    approved: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-danger-100 text-danger-600',
    deactivated: 'bg-ivory-200 text-ink-700',
};

export function AccountStatusChip({
    status,
    className,
}: {
    status: AccountStatus;
    className?: string;
}) {
    const { t } = useTranslation();

    return (
        <span
            className={cn(
                'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium',
                styles[status],
                className,
            )}
        >
            {t(labels[status])}
        </span>
    );
}
