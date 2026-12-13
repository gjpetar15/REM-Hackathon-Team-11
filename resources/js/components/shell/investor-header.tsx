import { Link, usePage } from '@inertiajs/react';
import { Bell } from 'lucide-react';
import { DemoBadge } from '@/components/shell/demo-badge';
import { RemLogo } from '@/components/shell/rem-logo';
import { useInitials } from '@/hooks/use-initials';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import { index as notifications } from '@/routes/notifications';
import { show as profile } from '@/routes/profile';

type Props = {
    /** "Welcome, Ana" (already translated). */
    greeting?: string;
    /** Page title (already translated). */
    title?: string;
};

/** The bell (task 18): opens the notifications page; a dot marks unread ones. */
function NotificationsButton({ tone }: { tone: 'light' | 'dark' }) {
    const { notificationsUnread } = usePage().props;
    const { t } = useTranslation();
    const unread = notificationsUnread > 0;

    return (
        <Link
            href={notifications()}
            className={cn(
                'relative inline-flex size-11 items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none',
                tone === 'dark'
                    ? 'bg-white/10 text-ivory-50 hover:bg-white/15 focus-visible:ring-champagne-500'
                    : 'border border-line bg-card text-ink-700 hover:bg-ivory-100 focus-visible:ring-ring',
            )}
        >
            <Bell aria-hidden className="size-5" />
            {unread && (
                <span
                    aria-hidden
                    className={cn(
                        'absolute top-2 right-2 size-2.5 rounded-full border-2 bg-champagne-500',
                        tone === 'dark' ? 'border-navy-900' : 'border-card',
                    )}
                />
            )}
            <span className="sr-only">
                {unread
                    ? t('Notifications (:count unread)', {
                          count: notificationsUnread,
                      })
                    : t('Notifications')}
            </span>
        </Link>
    );
}

/**
 * Header of the investor portal, as in Figma (02 · Dashboard / 03 · Desktop):
 *
 *  - below 768px: a navy block with the logo, bell, avatar → Profile, the
 *    greeting, the page title and the DEMO chip;
 *  - from 768px: greeting, title and DEMO chip on the page, bell on the right
 *    (logo and user live in the sidebar).
 */
export function InvestorHeader({ greeting, title }: Props) {
    const { auth } = usePage().props;
    const { t } = useTranslation();
    const getInitials = useInitials();

    return (
        <header>
            {/* Mobile */}
            <div className="rounded-b-[1.75rem] bg-navy-900 px-5 pt-4 pb-6 md:hidden">
                <div className="flex items-center gap-2">
                    <Link
                        href={dashboard()}
                        className="min-w-0 rounded-md focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:outline-none"
                    >
                        <RemLogo
                            tone="light"
                            tagline={t('Private investor portal')}
                        />
                    </Link>

                    <div className="ml-auto flex shrink-0 items-center gap-2">
                        <NotificationsButton tone="dark" />
                        {auth.user && (
                            <Link
                                href={profile()}
                                className="flex size-11 items-center justify-center rounded-full bg-champagne-500 text-sm font-semibold text-navy-900 focus-visible:ring-2 focus-visible:ring-champagne-300 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900 focus-visible:outline-none"
                            >
                                <span aria-hidden>
                                    {getInitials(auth.user.name)}
                                </span>
                                <span className="sr-only">
                                    {t('Open your profile')}
                                </span>
                            </Link>
                        )}
                    </div>
                </div>

                {greeting && (
                    <p className="mt-6 text-sm text-navy-100">{greeting}</p>
                )}
                {title && (
                    <h1 className="mt-1 font-display text-3xl leading-tight text-ivory-50">
                        {title}
                    </h1>
                )}
                <DemoBadge tone="dark" className="mt-2" />
            </div>

            {/* Desktop */}
            <div className="mx-auto hidden w-full max-w-6xl items-end gap-4 px-8 pt-8 md:flex">
                <div className="min-w-0">
                    {greeting && (
                        <p className="text-sm text-ink-500">{greeting}</p>
                    )}
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                        {title && (
                            <h1 className="font-display text-3xl leading-tight text-navy-900">
                                {title}
                            </h1>
                        )}
                        <DemoBadge />
                    </div>
                </div>

                <div className="ml-auto">
                    <NotificationsButton tone="light" />
                </div>
            </div>
        </header>
    );
}
