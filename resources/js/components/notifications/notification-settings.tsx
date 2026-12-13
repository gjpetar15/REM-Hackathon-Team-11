import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { SwitchButton } from '@/components/shared/switch-button';
import { useTranslation } from '@/lib/i18n';
import {
    currentPushSubscription,
    pushPermission,
    pushSupported,
    subscribeToPush,
    unsubscribeFromPush,
} from '@/lib/push';
import { update as updateSettings } from '@/routes/notifications/settings';
import {
    subscribe as pushSubscribe,
    unsubscribe as pushUnsubscribe,
} from '@/routes/notifications/push';

export type NotificationSettingsData = {
    settings: { emailReminders: boolean };
    push: { available: boolean; publicKey: string | null };
};

/** "Push notifications on this device": subscribe / unsubscribe this browser. */
function PushSetting({ push }: { push: NotificationSettingsData['push'] }) {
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
        <div className="flex items-start gap-3 px-4 py-4">
            <div className="min-w-0 flex-1">
                <label
                    htmlFor="push-switch"
                    className="text-sm font-medium text-navy-900"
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
 * Notification settings on the profile page (task 18): in-app notifications
 * are always on (under the bell); push on this device and reminder emails can
 * be switched.
 */
export function NotificationSettings({
    settings,
    push,
}: NotificationSettingsData) {
    const { t } = useTranslation();

    return (
        <section
            id="notification-settings"
            aria-labelledby="notification-settings-heading"
            className="scroll-mt-24 overflow-hidden rounded-2xl border border-line bg-card"
        >
            <h2
                id="notification-settings-heading"
                className="px-4 pt-4 font-semibold text-navy-900"
            >
                {t('Notification settings')}
            </h2>
            <div className="divide-y divide-line">
                <div className="px-4 py-4">
                    <p className="text-sm font-medium text-navy-900">
                        {t('In-app notifications')}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-500">
                        {t('Always on, under the bell.')}
                    </p>
                </div>
                <PushSetting push={push} />
                <div className="flex items-start gap-3 px-4 py-4">
                    <div className="min-w-0 flex-1">
                        <label
                            htmlFor="email-reminders"
                            className="text-sm font-medium text-navy-900"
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
            <p className="border-t border-line px-4 py-3 text-xs text-ink-500">
                {t(
                    'Invitation, confirmation and decline emails are always sent.',
                )}
            </p>
        </section>
    );
}
