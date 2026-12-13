import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { BottomNav } from '@/components/shell/bottom-nav';
import { InvestorHeader } from '@/components/shell/investor-header';
import { investorNavItems } from '@/components/shell/navigation';
import { RemLogo } from '@/components/shell/rem-logo';
import { ShellMain } from '@/components/shell/shell-main';
import { SidebarAccount } from '@/components/shell/sidebar-account';
import { SidebarNav } from '@/components/shell/sidebar-nav';
import { MAIN_CONTENT_ID, SkipLink } from '@/components/shell/skip-link';
import { useTranslation } from '@/lib/i18n';
import { dashboard } from '@/routes';
import { show as profile } from '@/routes/profile';
import type { PageLayoutProps } from '@/types';

type Props = PageLayoutProps & {
    children: ReactNode;
};

/** Bottom of the desktop sidebar: the signed-in investor with sign-out (Figma). */
function SidebarFooter() {
    const { auth } = usePage().props;
    const { t } = useTranslation();

    return (
        <div className="mt-auto px-3">
            <SidebarAccount
                href={profile()}
                subtitle={
                    auth.user?.visibility === 'visible'
                        ? t('Visible investor')
                        : t('Anonymous investor')
                }
            />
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

                <ShellMain
                    id={MAIN_CONTENT_ID}
                    tabIndex={-1}
                    className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-28 focus:outline-none md:px-8 md:pt-6 md:pb-12"
                >
                    {children}
                </ShellMain>
            </div>

            <BottomNav items={investorNavItems} label={t('Main navigation')} />
        </div>
    );
}
