import { Link, useHttp, usePage } from '@inertiajs/react';
import { Bell, BellOff, Settings } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { forwardRef, useState } from 'react';
import { useDescribeNotification } from '@/components/notifications/describe';
import type { NotificationItem } from '@/components/notifications/describe';
import { Skeleton } from '@/components/ui/skeleton';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { feed, read } from '@/routes/notifications';
import { show as profile } from '@/routes/profile';

export type BellTone = 'light' | 'dark';

type BellButtonProps = ComponentProps<'button'> & {
    tone: BellTone;
    dot: boolean;
    label: string;
};

/** The round bell button with its unread dot (trigger of both menus). */
export const BellButton = forwardRef<HTMLButtonElement, BellButtonProps>(
    function BellButton({ tone, dot, label, className, ...props }, ref) {
        return (
            <button
                ref={ref}
                type="button"
                className={cn(
                    'relative inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none',
                    tone === 'dark'
                        ? 'bg-white/10 text-ivory-50 hover:bg-white/15 focus-visible:ring-champagne-500 data-[state=open]:bg-white/20'
                        : 'text-ink-700 hover:bg-ivory-100 focus-visible:ring-ring data-[state=open]:bg-ivory-100',
                    className,
                )}
                {...props}
            >
                <Bell aria-hidden className="size-5" />
                {dot && (
                    <span
                        aria-hidden
                        className={cn(
                            'absolute top-2 right-2 size-2.5 rounded-full border-2 bg-champagne-500',
                            tone === 'dark'
                                ? 'border-navy-900'
                                : 'border-ivory-50',
                        )}
                    />
                )}
                <span className="sr-only">{label}</span>
            </button>
        );
    },
);

/** Panel of a bell menu: a header, a scrolling body and an optional footer. */
export function BellPanel({
    title,
    action,
    footer,
    children,
}: {
    title: string;
    action?: ReactNode;
    footer?: ReactNode;
    children: ReactNode;
}) {
    return (
        <>
            <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
                <p className="font-semibold text-navy-900">{title}</p>
                {action}
            </div>
            <div className="max-h-[min(26rem,65svh)] overflow-y-auto overscroll-contain">
                {children}
            </div>
            {footer && (
                <div className="border-t border-line p-1.5">{footer}</div>
            )}
        </>
    );
}

export const bellMenuContent =
    'w-[min(23rem,calc(100vw-1rem))] rounded-2xl border-line bg-card p-0 shadow-xl';

export function BellLoading() {
    return (
        <div aria-hidden className="grid gap-4 p-4">
            {[0, 1, 2].map((row) => (
                <div key={row} className="flex gap-3">
                    <Skeleton className="size-9 rounded-full" />
                    <div className="grid flex-1 gap-2">
                        <Skeleton className="h-3.5 w-2/3" />
                        <Skeleton className="h-3 w-full" />
                    </div>
                </div>
            ))}
        </div>
    );
}

type Feed = { notifications: NotificationItem[] };

/**
 * The investor's bell (task 18): opens the newest notifications in a
 * dropdown instead of a separate page. They are loaded when it opens and
 * marked read once shown; the settings live on the profile page.
 */
export function NotificationsMenu({ tone }: { tone: BellTone }) {
    const page = usePage();
    const { t } = useTranslation();
    const { formatRelativeDate } = useFormat();
    const describe = useDescribeNotification();
    const feedRequest = useHttp<Record<string, never>, Feed>({});
    const readRequest = useHttp<Record<string, never>>({});
    const [items, setItems] = useState<NotificationItem[] | null>(null);
    const [failed, setFailed] = useState(false);
    // The page whose unread count was cleared here; the next visit brings
    // the real count again.
    const [clearedOn, setClearedOn] = useState<unknown>(null);
    const unread = clearedOn === page ? 0 : page.props.notificationsUnread;

    const load = () => {
        setFailed(false);
        feedRequest
            .get(feed.url())
            .then((response) => {
                setItems(response.notifications);

                if (response.notifications.some((item) => item.unread)) {
                    readRequest
                        .post(read.url())
                        .then(() => setClearedOn(page))
                        .catch(() => undefined);
                }
            })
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
                    tone={tone}
                    dot={unread > 0}
                    label={
                        unread > 0
                            ? t('Notifications (:count unread)', {
                                  count: unread,
                              })
                            : t('Notifications')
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
                    title={t('Notifications')}
                    action={
                        <DropdownMenuItem
                            asChild
                            className="-mr-2 min-h-9 gap-1.5 rounded-full px-2.5 text-xs font-medium text-champagne-700 focus:bg-ivory-100 focus:text-champagne-700"
                        >
                            <Link
                                href={`${profile().url}#notification-settings`}
                            >
                                <Settings aria-hidden className="size-3.5" />
                                {t('Settings')}
                            </Link>
                        </DropdownMenuItem>
                    }
                >
                    {failed ? (
                        <div className="grid justify-items-start gap-2 p-4 text-sm text-ink-700">
                            <p>{t('The notifications could not be loaded.')}</p>
                            <button
                                type="button"
                                onClick={load}
                                className="font-medium text-champagne-700 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                                {t('Try again')}
                            </button>
                        </div>
                    ) : items === null ? (
                        <BellLoading />
                    ) : items.length === 0 ? (
                        <div className="grid justify-items-center gap-2 px-6 py-10 text-center">
                            <BellOff
                                aria-hidden
                                className="size-6 text-ink-400"
                            />
                            <p className="font-medium text-ink-900">
                                {t('No notifications yet.')}
                            </p>
                            <p className="text-sm text-ink-500">
                                {t(
                                    'You will see payments, confirmations and reminders here.',
                                )}
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-line">
                            {items.map((notification) => {
                                const item = describe(notification.data);
                                const Icon = item.icon;

                                return (
                                    <DropdownMenuItem
                                        key={notification.id}
                                        asChild
                                        className={cn(
                                            'items-start gap-3 rounded-none px-4 py-3.5 focus:bg-ivory-50',
                                            notification.unread &&
                                                'bg-champagne-100/40',
                                        )}
                                    >
                                        <Link href={item.href}>
                                            <span
                                                className={cn(
                                                    'flex size-9 shrink-0 items-center justify-center rounded-full',
                                                    item.tone,
                                                )}
                                            >
                                                <Icon
                                                    aria-hidden
                                                    className="size-[1.125rem]"
                                                />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span
                                                    className={cn(
                                                        'block text-sm',
                                                        notification.unread
                                                            ? 'font-semibold text-navy-900'
                                                            : 'font-medium text-ink-700',
                                                    )}
                                                >
                                                    {item.title}
                                                </span>
                                                <span className="mt-0.5 block text-sm leading-snug text-ink-500">
                                                    {item.body}
                                                </span>
                                                <span className="mt-1 block text-xs text-ink-400">
                                                    {formatRelativeDate(
                                                        notification.createdAt,
                                                    )}
                                                </span>
                                            </span>
                                            {notification.unread && (
                                                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-champagne-500">
                                                    <span className="sr-only">
                                                        {t('New')}
                                                    </span>
                                                </span>
                                            )}
                                        </Link>
                                    </DropdownMenuItem>
                                );
                            })}
                        </div>
                    )}
                </BellPanel>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
