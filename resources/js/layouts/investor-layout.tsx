import { Link, usePage } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { BottomNav } from '@/components/shell/bottom-nav';
import { DemoBadge } from '@/components/shell/demo-badge';
import { InvestorHeader } from '@/components/shell/investor-header';
import { investorNavItems } from '@/components/shell/navigation';
import { RemLogo } from '@/components/shell/rem-logo';
import { SidebarNav } from '@/components/shell/sidebar-nav';
import { MAIN_CONTENT_ID, SkipLink } from '@/components/shell/skip-link';
import { useInitials } from '@/hooks/use-initials';
import { useTranslation } from '@/lib/i18n';
import { dashboard } from '@/routes';
import { index as adminIndex } from '@/routes/admin';
import { show as profile } from '@/routes/profile';
import type { PageLayoutProps } from '@/types';

type Props = PageLayoutProps & {
    children: ReactNode;
};

/** Bottom of the desktop sidebar: DEMO note and the signed-in user (Figma). */
function SidebarFooter() {
    const { auth, demoMode } = usePage().props;
    const { t } = useTranslation();
    const getInitials = useInitials();
    const user = auth.user;
    const isAdmin =
        user?.role === 'admin' && user.account_status === 'approved';

    return (
        <div className="mt-auto grid gap-3 px-3">
            {demoMode && (
                <div className="grid gap-2 rounded-lg bg-navy-800 p-3">
                    <DemoBadge tone="dark" withLabel={false} />
                    <p className="text-xs leading-relaxed text-navy-100">
                        {t(
                            'Simulated data for the presentation. No transactions are made.',
                        )}
                    </p>
                </div>
            )}

            {isAdmin && (
                <Link
                    href={adminIndex()}
                    className="flex min-h-11 items-center gap-3 rounded-md border border-navy-700 px-3 text-sm font-medium text-champagne-300 transition-colors hover:bg-navy-800 focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:outline-none"
                >
                    <ShieldCheck aria-hidden className="size-4" />
                    {t('Admin panel')}
                </Link>
            )}

            {user && (
                <Link
                    href={profile()}
                    className="flex min-h-11 items-center gap-3 rounded-md border-t border-navy-700 px-1 pt-3 focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:outline-none"
                >
                    <span
                        aria-hidden
                        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-champagne-500 text-xs font-semibold text-navy-900"
                    >
                        {getInitials(user.name)}
                    </span>
                    <span className="grid min-w-0 leading-tight">
                        <span className="truncate text-sm font-medium text-ivory-50">
                            {user.name}
                        </span>
                        <span className="truncate text-xs text-navy-100">
                            {isAdmin
                                ? t('Administrator')
                                : user.visibility === 'visible'
                                  ? t('Visible investor')
                                  : t('Anonymous investor')}
                        </span>
                    </span>
                </Link>
            )}
        </div>
    );
}

/**
 * Investor portal layout (task 06, Figma "02 · Mobile" and "03 · Desktop"):
 * navy sidebar from 768px, persistent bottom navigation below it. Pages set
 * their title through layout props:
 *
 *   Investments.layout = { titleKey: 'Investments' } satisfies PageLayoutProps;
 */
export default function InvestorLayout({ children, title, titleKey }: Props) {
    const { auth } = usePage().props;
    const { t } = useTranslation();
    const firstName = auth.user?.name.trim().split(/\s+/u)[0] ?? '';

    return (
        <div className="min-h-svh bg-background md:flex">
            <SkipLink />

            <aside className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col gap-8 bg-navy-900 py-6 md:flex">
                <Link
                    href={dashboard()}
                    className="mx-5 rounded-md focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:outline-none"
                >
                    <RemLogo
                        tone="light"
                        tagline={t('Private investor portal')}
                    />
                </Link>

                <SidebarNav
                    items={investorNavItems}
                    label={t('Main navigation')}
                />

                <SidebarFooter />
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <InvestorHeader
                    greeting={
                        firstName
                            ? t('Welcome, :name', { name: firstName })
                            : undefined
                    }
                    // The page's own titleKey wins: setLayoutProps() values
                    // (e.g. the login screen's title) can outlive a redirect.
                    title={titleKey ? t(titleKey) : title}
                />

                <main
                    id={MAIN_CONTENT_ID}
                    tabIndex={-1}
                    className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-28 focus:outline-none md:px-8 md:pt-6 md:pb-12"
                >
                    {children}
                </main>
            </div>

            <BottomNav items={investorNavItems} label={t('Main navigation')} />
        </div>
    );
}
