import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Menu } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { adminNavItems } from '@/components/shell/navigation';
import { PageHeading } from '@/components/shell/page-heading';
import { RemLogo } from '@/components/shell/rem-logo';
import { ShellHeader } from '@/components/shell/shell-header';
import { SidebarNav } from '@/components/shell/sidebar-nav';
import { MAIN_CONTENT_ID, SkipLink } from '@/components/shell/skip-link';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import { index as adminIndex } from '@/routes/admin';
import type { PageLayoutProps } from '@/types';

type Props = PageLayoutProps & {
    children: ReactNode;
};

/** Navy sidebar content: logo, admin sections, link back to the portal. */
function AdminSidebarContent({ onNavigate }: { onNavigate?: () => void }) {
    const { adminNav } = usePage().props;
    const { t } = useTranslation();

    return (
        <div className="flex h-full flex-col gap-6 py-5">
            <Link
                href={adminIndex()}
                onClick={onNavigate}
                className="mx-6 grid gap-1 rounded-sm focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:outline-none"
            >
                <RemLogo tone="light" />
                <span className="text-xs font-medium tracking-wide text-champagne-300 uppercase">
                    {t('shell.admin.title')}
                </span>
            </Link>

            <SidebarNav
                items={adminNavItems}
                label={t('shell.admin.label')}
                badges={{ accessRequests: adminNav?.pendingAccessRequests }}
                onNavigate={onNavigate}
            />

            <div className="mt-auto px-3">
                <Link
                    href={dashboard()}
                    onClick={onNavigate}
                    className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium text-navy-100 transition-colors hover:bg-navy-800 hover:text-ivory-50 focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:outline-none"
                >
                    <ArrowLeft aria-hidden className="size-4" />
                    {t('shell.admin.backToPortal')}
                </Link>
            </div>
        </div>
    );
}

/**
 * Admin area layout (task 06): its own navy sidebar from 768px, a slide-in
 * menu below it. The "Access requests" item shows the pending count.
 */
export default function AdminLayout({ children, title, titleKey }: Props) {
    const { t } = useTranslation();
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <div className="min-h-svh bg-background md:flex">
            <SkipLink />

            <aside className="sticky top-0 hidden h-svh w-64 shrink-0 bg-navy-900 md:block">
                <AdminSidebarContent />
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <ShellHeader
                    subtitle={t('shell.admin.title')}
                    homeHref={adminIndex()}
                    leading={
                        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                            <SheetTrigger asChild>
                                <button
                                    type="button"
                                    className="-ml-2 inline-flex size-11 items-center justify-center rounded-full text-ink-700 hover:bg-ivory-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:hidden"
                                >
                                    <Menu aria-hidden className="size-5" />
                                    <span className="sr-only">
                                        {t('shell.openMenu')}
                                    </span>
                                </button>
                            </SheetTrigger>
                            <SheetContent
                                side="left"
                                className="w-72 border-navy-700 bg-navy-900 p-0 text-navy-100"
                            >
                                <SheetTitle className="sr-only">
                                    {t('shell.admin.title')}
                                </SheetTitle>
                                <SheetDescription className="sr-only">
                                    {t('shell.admin.label')}
                                </SheetDescription>
                                <AdminSidebarContent
                                    onNavigate={() => setMenuOpen(false)}
                                />
                            </SheetContent>
                        </Sheet>
                    }
                />

                <main
                    id={MAIN_CONTENT_ID}
                    tabIndex={-1}
                    className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 focus:outline-none md:px-8 md:pb-12"
                >
                    <PageHeading title={title} titleKey={titleKey} />
                    {children}
                </main>
            </div>
        </div>
    );
}
