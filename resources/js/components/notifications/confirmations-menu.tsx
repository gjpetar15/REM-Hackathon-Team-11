import { Link, useHttp, usePage } from '@inertiajs/react';
import { ArrowRight, ClipboardCheck } from 'lucide-react';
import { useState } from 'react';
import {
    BellButton,
    BellLoading,
    BellPanel,
    bellMenuContent,
} from '@/components/notifications/notifications-menu';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { feed, index as allocationsIndex } from '@/routes/admin/allocations';
import { show as userShow } from '@/routes/admin/users';
import type { AdminAllocation } from '@/types/investments';

type Feed = { total: number; allocations: AdminAllocation[] };

/**
 * The admin's bell (task 18): the newest allocations waiting for REM in a
 * dropdown, with the way to the full confirmations queue.
 */
export function ConfirmationsMenu() {
    const { adminNav } = usePage().props;
    const { t } = useTranslation();
    const { formatEUR, formatRelativeDate } = useFormat();
    const request = useHttp<Record<string, never>, Feed>({});
    const [data, setData] = useState<Feed | null>(null);
    const [failed, setFailed] = useState(false);
    const pending = data?.total ?? adminNav?.pendingAllocations ?? 0;

    const load = () => {
        setFailed(false);
        request
            .get(feed.url())
            .then(setData)
            .catch(() => setFailed(true));
    };

    return (
        <DropdownMenu
            onOpenChange={(open) => {
                if (open) {
                    load();
                }
            }}
        >
            <DropdownMenuTrigger asChild>
                <BellButton
                    tone="light"
                    dot={pending > 0}
                    label={
                        pending > 0
                            ? t(':count pending', { count: pending })
                            : t('Confirmations')
                    }
                />
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                sideOffset={8}
                collisionPadding={8}
                className={bellMenuContent}
            >
                <BellPanel
                    title={t('Waiting for confirmation')}
                    action={
                        pending > 0 && (
                            <span className="rounded-full bg-champagne-100 px-2.5 py-0.5 text-xs font-semibold text-champagne-700 tabular-nums">
                                {pending}
                            </span>
                        )
                    }
                    footer={
                        <DropdownMenuItem
                            asChild
                            className="min-h-10 justify-center gap-2 rounded-xl font-medium text-navy-900 focus:bg-ivory-100"
                        >
                            <Link href={allocationsIndex()}>
                                {t('Open confirmations')}
                                <ArrowRight aria-hidden />
                            </Link>
                        </DropdownMenuItem>
                    }
                >
                    {failed ? (
                        <div className="grid justify-items-start gap-2 p-4 text-sm text-ink-700">
                            <p>{t('The list could not be loaded.')}</p>
                            <button
                                type="button"
                                onClick={load}
                                className="font-medium text-champagne-700 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                                {t('Try again')}
                            </button>
                        </div>
                    ) : data === null ? (
                        <BellLoading />
                    ) : data.allocations.length === 0 ? (
                        <div className="grid justify-items-center gap-2 px-6 py-10 text-center">
                            <ClipboardCheck
                                aria-hidden
                                className="size-6 text-ink-400"
                            />
                            <p className="font-medium text-ink-900">
                                {t('Nothing is waiting for confirmation.')}
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-line">
                            {data.allocations.map((allocation) => (
                                <DropdownMenuItem
                                    key={allocation.id}
                                    asChild
                                    className="items-start gap-3 rounded-none px-4 py-3 focus:bg-ivory-50"
                                >
                                    <Link
                                        href={
                                            allocation.investor
                                                ? userShow(
                                                      allocation.investor.id,
                                                  )
                                                : allocationsIndex()
                                        }
                                    >
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate text-sm font-semibold text-navy-900">
                                                {allocation.investor?.name}
                                            </span>
                                            <span className="block truncate text-sm text-ink-500">
                                                {allocation.projectName}
                                            </span>
                                            <span className="mt-0.5 block text-xs text-ink-400">
                                                {formatRelativeDate(
                                                    allocation.submittedAt,
                                                )}
                                            </span>
                                        </span>
                                        <span className="shrink-0 text-sm font-semibold text-navy-900 tabular-nums">
                                            {formatEUR(allocation.amountEur)}
                                        </span>
                                    </Link>
                                </DropdownMenuItem>
                            ))}
                        </div>
                    )}
                </BellPanel>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
