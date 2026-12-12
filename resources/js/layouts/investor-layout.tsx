import { Link, usePage } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { BottomNav } from '@/components/shell/bottom-nav';
import { investorNavItems } from '@/components/shell/navigation';
import { PageHeading } from '@/components/shell/page-heading';
import { RemLogo } from '@/components/shell/rem-logo';
import { ShellHeader } from '@/components/shell/shell-header';
import { SidebarNav } from '@/components/shell/sidebar-nav';
import { MAIN_CONTENT_ID, SkipLink } from '@/components/shell/skip-link';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import { index as adminIndex } from '@/routes/admin';
import type { PageLayoutProps } from '@/types';

type Props = PageLayoutProps & {
    children: ReactNode;
};

/**
 * Investor portal layout (task 06): navy sidebar from 768px, persistent
 * bottom navigation below it. Pages set their title through layout props:
 *
 *   Investments.layout = { titleKey: 'shell.nav.investments' } satisfies PageLayoutProps;
 */
export default function InvestorLayout({ children, title, titleKey }: Props) {
    const { auth } = usePage().props;
    const { t } = useTranslation();
    const firstName = auth.user?.name.trim().split(/\s+/u)[0] ?? '';
    const isAdmin =
        auth.user?.role === 'admin' && auth.user.account_status === 'approved';

    return (
        <div className="min-h-svh bg-background md:flex">
            <SkipLink />

            <aside className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col gap-6 bg-navy-900 py-5 md:flex">
                <Link
                    href={dashboard()}
                    className="mx-6 flex h-10 items-center rounded-sm focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:outline-none"
                >
                    <RemLogo tone="light" />
                </Link>

                <SidebarNav
                    items={investorNavItems}
                    label={t('shell.nav.label')}
                />

                {isAdmin && (
                    <div className="mt-auto px-3">
                        <Link
                            href={adminIndex()}
                            className="flex min-h-11 items-center gap-3 rounded-md border border-navy-700 px-3 text-sm font-medium text-champagne-300 transition-colors hover:bg-navy-800 focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:outline-none"
                        >
                            <ShieldCheck aria-hidden className="size-4" />
                            {t('shell.admin.open')}
                        </Link>
                    </div>
                )}
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <ShellHeader
                    subtitle={t('shell.portalName')}
                    homeHref={dashboard()}
                />

                <main
                    id={MAIN_CONTENT_ID}
                    tabIndex={-1}
                    className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 focus:outline-none md:px-8 md:pb-12"
                >
                    <PageHeading
                        eyebrow={
                            firstName
                                ? t('shell.greeting', { name: firstName })
                                : undefined
                        }
                        title={title}
                        titleKey={titleKey}
                    />
                    {children}
                </main>
            </div>

            <BottomNav items={investorNavItems} label={t('shell.nav.label')} />
        </div>
    );
}
