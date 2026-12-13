import { Head, Link, router } from '@inertiajs/react';
import { BellOff, CircleCheck, CircleX, Wallet } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import { SwitchButton } from '@/components/shared/switch-button';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import {
    currentPushSubscription,
    pushPermission,
    pushSupported,
    subscribeToPush,
    unsubscribeFromPush,
} from '@/lib/push';
import { cn } from '@/lib/utils';
import { allocate, index as investments } from '@/routes/investments';
import { update as updateSettings } from '@/routes/notifications/settings';
import {
    subscribe as pushSubscribe,
    unsubscribe as pushUnsubscribe,
} from '@/routes/notifications/push';
import type { PageLayoutProps } from '@/types';

type NotificationData =
    | { kind: 'payment_recorded'; amountEur: number; paidOn: string }
    | {
          kind: 'allocation_confirmed';
          projectName: string;
          projectSlug: string;
          amountEur: number;
      }
    | {
          kind: 'allocation_declined';
          projectName: string;
          projectSlug: string;
          amountEur: number;
          reason: string | null;
      }
    | { kind: 'unallocated_reminder'; amountEur: number };

type NotificationItem = {
    id: string;
    data: NotificationData;
    unread: boolean;
    createdAt: string | null;
};

type Props = {
    notifications: NotificationItem[];
    settings: { emailReminders: boolean };
    push: { available: boolean; publicKey: string | null };
};

type Described = {
    icon: LucideIcon;
    tone: string;
    title: string;
    body: string;
    href: string;
};

/** Title, text and target of one notification, in the current language. */
function useDescribe() {
    const { t } = useTranslation();
    const { formatEUR } = useFormat();

    return (data: NotificationData): Described => {
        switch (data.kind) {
            case 'payment_recorded':
                return {
                    icon: Wallet,
                    tone: 'bg-ivory-100 text-champagne-700',
                    title: t('Payment recorded'),
                    body: t(
                        'REM recorded your payment of :amount. You can now allocate it to projects.',
                        { amount: formatEUR(data.amountEur) },
                    ),
                    href: investments().url,
                };
            case 'allocation_confirmed':
                return {
                    icon: CircleCheck,
                    tone: 'bg-emerald-100 text-emerald-700',
                    title: t('Your allocation was confirmed'),
                    body: t(
                        ':project · :amount. It is now locked and can no longer be moved.',
                        {
                            project: data.projectName,
                            amount: formatEUR(data.amountEur),
                        },
                    ),
                    href: investments().url,
                };
            case 'allocation_declined':
                return {
                    icon: CircleX,
                    tone: 'bg-danger-100 text-danger-600',
                    title: t('Your allocation was declined'),
                    body: [
                        t(
                            ':project · :amount. The money is unallocated again.',
                            {
                                project: data.projectName,
                                amount: formatEUR(data.amountEur),
                            },
                        ),
                        data.reason
                            ? t('Reason: :reason', { reason: data.reason })
                            : '',
                    ]
                        .filter(Boolean)
                        .join(' '),
                    href: allocate().url,
                };
            case 'unallocated_reminder':
                return {
                    icon: Wallet,
                    tone: 'bg-champagne-100 text-champagne-700',
                    title: t('You have :amount to allocate', {
                        amount: formatEUR(data.amountEur),
                    }),
                    body: t('Choose projects for it in a few steps.'),
                    href: allocate().url,
                };
        }
    };
}

/** "Push notifications on this device": subscribe / unsubscribe this browser. */
function PushSetting({ push }: { push: Props['push'] }) {
    const { t } = useTranslation();
    const [subscribed, setSubscribed] = useState(false);
    const [busy, setBusy] = useState(false);
    const [blocked, setBlocked] = useState(false);
    const supported = pushSupported();

    useEffect(() => {
        if (!supported) {
            return;
        }

        setBlocked(pushPermission() === 'denied');
        currentPushSubscription()
            .then((subscription) => setSubscribed(subscription !== null))
            .catch(() => setSubscribed(false));
    }, [supported]);

    const toggle = async (on: boolean) => {
        setBusy(true);

        try {
            if (on && push.publicKey) {
                const subscription = await subscribeToPush(push.publicKey);

                if (subscription === null) {
                    setBlocked(pushPermission() === 'denied');

                    return;
                }

                router.post(pushSubscribe().url, subscription, {
                    preserveScroll: true,
                    onSuccess: () => setSubscribed(true),
                });
            } else {
                const endpoint = await unsubscribeFromPush();
                setSubscribed(false);

                if (endpoint) {
                    router.delete(pushUnsubscribe().url, {
                        data: { endpoint },
                        preserveScroll: true,
                    });
                }
            }
        } finally {
            setBusy(false);
        }
    };

    const note = !push.available
        ? t('Push notifications are not set up on this server yet.')
        : !supported
          ? t('This browser does not support push notifications.')
          : blocked
            ? t(
                  'Notifications are blocked in your browser settings for this site.',
              )
            : t('Confirmations, declines and reminders, on this device only.');

    return (
        <div className="flex items-start gap-3 py-4">
            <div className="min-w-0 flex-1">
                <label
                    htmlFor="push-switch"
                    className="font-medium text-ink-900"
                >
                    {t('Push notifications on this device')}
                </label>
                <p className="mt-0.5 text-xs text-ink-500">{note}</p>
            </div>
            <SwitchButton
                id="push-switch"
                checked={subscribed}
                disabled={busy || !push.available || !supported || blocked}
                onChange={toggle}
            />
        </div>
    );
}

/**
 * Notifications (task 18, Figma 18.8): what REM did with the investor's
 * money and reminders about unallocated money, plus the notification
 * settings. Opening the page marks everything as read.
 */
export default function NotificationsIndex({
    notifications,
    settings,
    push,
}: Props) {
    const { t } = useTranslation();
    const { formatRelativeDate } = useFormat();
    const describe = useDescribe();

    return (
        <>
            <Head title={t('Notifications')} />

            <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-start">
                <section aria-labelledby="notifications-heading">
                    <h2 id="notifications-heading" className="sr-only">
                        {t('Notifications')}
                    </h2>
                    {notifications.length === 0 ? (
                        <EmptyState
                            icon={BellOff}
                            title={t('No notifications yet.')}
                            description={t(
                                'You will see payments, confirmations and reminders here.',
                            )}
                            className="rounded-2xl border border-line bg-card"
                        />
                    ) : (
                        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
                            {notifications.map((notification) => {
                                const item = describe(notification.data);
                                const Icon = item.icon;

                                return (
                                    <li key={notification.id}>
                                        <Link
                                            href={item.href}
                                            className="flex gap-3 px-4 py-4 transition-colors hover:bg-ivory-50 focus-visible:bg-ivory-50 focus-visible:outline-none"
                                        >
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
                                                <span className="mt-0.5 block text-sm text-ink-500">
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
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>

                <section
                    aria-labelledby="notification-settings-heading"
                    className="rounded-2xl border border-line bg-card px-5"
                >
                    <h2
                        id="notification-settings-heading"
                        className="pt-5 font-semibold text-navy-900"
                    >
                        {t('Notification settings')}
                    </h2>
                    <div className="divide-y divide-line">
                        <div className="flex items-start gap-3 py-4">
                            <div className="min-w-0 flex-1">
                                <p className="font-medium text-ink-900">
                                    {t('In-app notifications')}
                                </p>
                                <p className="mt-0.5 text-xs text-ink-500">
                                    {t('Always on, under the bell.')}
                                </p>
                            </div>
                        </div>
                        <PushSetting push={push} />
                        <div className="flex items-start gap-3 py-4">
                            <div className="min-w-0 flex-1">
                                <label
                                    htmlFor="email-reminders"
                                    className="font-medium text-ink-900"
                                >
                                    {t('Reminder emails')}
                                </label>
                                <p className="mt-0.5 text-xs text-ink-500">
                                    {t(
                                        'At most one a week while you have unallocated money.',
                                    )}
                                </p>
                            </div>
                            <SwitchButton
                                id="email-reminders"
                                checked={settings.emailReminders}
                                onChange={(checked) =>
                                    router.patch(
                                        updateSettings().url,
                                        { email_reminders: checked },
                                        { preserveScroll: true },
                                    )
                                }
                            />
                        </div>
                    </div>
                    <p className="border-t border-line py-4 text-xs text-ink-500">
                        {t(
                            'Invitation, confirmation and decline emails are always sent.',
                        )}
                    </p>
                </section>
            </div>
        </>
    );
}

NotificationsIndex.layout = {
    titleKey: 'Notifications',
} satisfies PageLayoutProps;
