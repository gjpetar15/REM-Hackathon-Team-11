import { CircleCheck, CircleX, Wallet } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { allocate, index as investments } from '@/routes/investments';

/** The data stored with each database notification (App\Notifications\*). */
export type NotificationData =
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

export type NotificationItem = {
    id: string;
    data: NotificationData;
    unread: boolean;
    createdAt: string | null;
};

export type DescribedNotification = {
    icon: LucideIcon;
    tone: string;
    title: string;
    body: string;
    href: string;
};

/** Title, text and target of one notification, in the current language. */
export function useDescribeNotification() {
    const { t } = useTranslation();
    const { formatEUR } = useFormat();

    return (data: NotificationData): DescribedNotification => {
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
                    body: t('Choose the projects for it on one screen.'),
                    href: allocate().url,
                };
        }
    };
}
