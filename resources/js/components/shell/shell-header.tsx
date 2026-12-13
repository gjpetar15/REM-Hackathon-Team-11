import { Link, usePage } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import { Bell } from 'lucide-react';
import type { ReactNode } from 'react';
import { DemoBadge } from '@/components/shell/demo-badge';
import LanguageSwitch from '@/components/language-switch';
import { RemLogo } from '@/components/shell/rem-logo';
import { useInitials } from '@/hooks/use-initials';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { index as allocationsIndex } from '@/routes/admin/allocations';
import { show as profile } from '@/routes/profile';

type Props = {
    /** "Private investor portal" or "Admin panel". */
    subtitle: string;
    /** Where the logo (shown on mobile) links to. */
    homeHref: NonNullable<InertiaLinkProps['href']>;
    /** Extra control before the logo on mobile, e.g. the admin menu button. */
    leading?: ReactNode;
};

const iconButton =
    'inline-flex size-11 items-center justify-center rounded-full text-ink-700 transition-colors hover:bg-ivory-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

/**
 * Top bar of the investor and admin layouts: logo slot (mobile; the sidebar
 * shows it on desktop), portal name, DEMO badge, language switch,
 * bell (allocations waiting for REM) and avatar → Profile.
 */
export function ShellHeader({ subtitle, homeHref, leading }: Props) {
    const { auth, adminNav } = usePage().props;
    const pending = adminNav?.pendingAllocations ?? 0;
    const { t } = useTranslation();
    const getInitials = useInitials();

    return (
        <header className="sticky top-0 z-30 border-b border-line bg-ivory-50/95 backdrop-blur supports-[backdrop-filter]:bg-ivory-50/80">
            <div className="flex h-16 items-center gap-2 px-4 md:px-8">
                {leading}

                <Link
                    href={homeHref}
                    className="rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:hidden"
                >
                    <RemLogo />
                </Link>

                <div className="hidden min-w-0 items-center gap-3 md:flex">
                    <span className="truncate text-sm font-medium text-ink-700">
                        {subtitle}
                    </span>
                    <DemoBadge />
                </div>

                <div className="ml-auto flex items-center gap-1 sm:gap-2">
                    <LanguageSwitch tone="light" />

                    {/* Task 18: for admins the bell is the confirmations queue. */}
                    <Link
                        href={allocationsIndex()}
                        className={cn(iconButton, 'relative')}
                    >
                        <Bell aria-hidden className="size-5" />
                        {pending > 0 && (
                            <span
                                aria-hidden
                                className="absolute top-2 right-2 size-2.5 rounded-full border-2 border-ivory-50 bg-champagne-500"
                            />
                        )}
                        <span className="sr-only">
                            {pending > 0
                                ? t(':count pending', { count: pending })
                                : t('Confirmations')}
                        </span>
                    </Link>

                    {auth.user && (
                        <Link
                            href={profile()}
                            className="inline-flex size-11 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                            <span
                                aria-hidden
                                className="flex size-9 items-center justify-center rounded-full bg-navy-900 text-xs font-semibold text-champagne-300"
                            >
                                {getInitials(auth.user.name)}
                            </span>
                            <span className="sr-only">
                                {t('Open your profile')}
                            </span>
                        </Link>
                    )}
                </div>
            </div>

            {/* Mobile: portal name and DEMO badge get their own line. */}
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-4 pb-2 md:hidden">
                <span className="text-xs font-medium text-ink-500">
                    {subtitle}
                </span>
                <DemoBadge />
            </div>
        </header>
    );
}
