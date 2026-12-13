import { Link, usePage } from '@inertiajs/react';
import { NotificationsMenu } from '@/components/notifications/notifications-menu';
import { DemoBadge } from '@/components/shell/demo-badge';
import { RemLogo } from '@/components/shell/rem-logo';
import { useInitials } from '@/hooks/use-initials';
import { useTranslation } from '@/lib/i18n';
import { dashboard } from '@/routes';
import { show as profile } from '@/routes/profile';

type Props = {
    /** "Welcome, Ana" (already translated). */
    greeting?: string;
    /** Page title (already translated). */
    title?: string;
};

/**
 * Header of the investor portal, as in Figma (02 · Dashboard / 03 · Desktop):
 *
 *  - below 768px: a navy bar with the logo, bell and avatar → Profile that
 *    stays at the top while scrolling, then the greeting, page title and
 *    DEMO chip, which scroll away;
 *  - from 768px: greeting, title and DEMO chip on the page, bell on the right
 *    (logo and user live in the sidebar).
 */
export function InvestorHeader({ greeting, title }: Props) {
    const { auth } = usePage().props;
    const { t } = useTranslation();
    const getInitials = useInitials();

    return (
        <>
            {/* Mobile: sticky bar. A sibling of <main>, so it sticks for the whole page. */}
            <header className="sticky top-0 z-40 bg-navy-900 px-5 py-3 md:hidden">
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
                        <NotificationsMenu tone="dark" />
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
            </header>

            <div className="rounded-b-[1.75rem] bg-navy-900 px-5 pt-3 pb-6 md:hidden">
                {greeting && (
                    <p className="text-sm text-navy-100">{greeting}</p>
                )}
                {title && (
                    <h1 className="mt-1 font-display text-3xl leading-tight text-ivory-50">
                        {title}
                    </h1>
                )}
                <DemoBadge tone="dark" className="mt-2" />
            </div>

            {/* Desktop */}
            <header className="mx-auto hidden w-full max-w-6xl items-end gap-4 px-8 pt-8 md:flex">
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
                    <NotificationsMenu tone="light" />
                </div>
            </header>
        </>
    );
}
