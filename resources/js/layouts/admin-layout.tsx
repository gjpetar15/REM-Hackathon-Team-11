import { Link, usePage } from '@inertiajs/react';
import { Menu } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import LanguageSwitch from '@/components/language-switch';
import { adminNavItems } from '@/components/shell/navigation';
import { PageHeading } from '@/components/shell/page-heading';
import { RemLogo } from '@/components/shell/rem-logo';
import { ShellHeader } from '@/components/shell/shell-header';
import { ShellMain } from '@/components/shell/shell-main';
import { SidebarAccount } from '@/components/shell/sidebar-account';
import { SidebarNav } from '@/components/shell/sidebar-nav';
import { MAIN_CONTENT_ID, SkipLink } from '@/components/shell/skip-link';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { useTranslation } from '@/lib/i18n';
import { index as adminIndex } from '@/routes/admin';
import { edit as editSecurity } from '@/routes/security';
import type { PageLayoutProps } from '@/types';

type Props = PageLayoutProps & {
    children: ReactNode;
};

/**
 * Navy sidebar content: logo, admin sections and the signed-in admin with a
 * sign-out button. In the phone menu it also holds the language switch.
 */
function AdminSidebarContent({ onNavigate }: { onNavigate?: () => void }) {
    const { adminNav } = usePage().props;
    const { t } = useTranslation();

    return (
        <div className="flex h-full flex-col gap-6 py-5">
            <Link
                href={adminIndex()}
                onClick={onNavigate}
                className="mx-5 rounded-md focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:outline-none"
            >
                <RemLogo tone="light" tagline={t('Admin panel')} />
            </Link>

            <SidebarNav
                items={adminNavItems}
                label={t('Admin navigation')}
                badges={{ confirmations: adminNav?.pendingAllocations }}
                onNavigate={onNavigate}
            />

            <div className="mt-auto grid gap-3 px-3">
                <div className="px-2 md:hidden">
                    <LanguageSwitch className="w-fit" />
                </div>
                <SidebarAccount
                    href={editSecurity()}
                    subtitle={t('Administrator')}
                    onNavigate={onNavigate}
                />
            </div>
        </div>
    );
}

/**
 * Admin area layout (task 06): its own navy sidebar from 768px, a slide-in
 * menu below it. The "Confirmations" item shows how many allocations wait
 * for REM (task 18).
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
                    subtitle={t('Admin panel')}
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
                                        {t('Open menu')}
                                    </span>
                                </button>
                            </SheetTrigger>
                            <SheetContent
                                side="left"
                                className="w-72 border-navy-700 bg-navy-900 p-0 text-navy-100"
                            >
                                <SheetTitle className="sr-only">
                                    {t('Admin panel')}
                                </SheetTitle>
                                <SheetDescription className="sr-only">
                                    {t('Admin navigation')}
                                </SheetDescription>
                                <AdminSidebarContent
                                    onNavigate={() => setMenuOpen(false)}
                                />
                            </SheetContent>
                        </Sheet>
                    }
                />

                <ShellMain
                    id={MAIN_CONTENT_ID}
                    tabIndex={-1}
                    className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 focus:outline-none md:px-8 md:pb-12"
                >
                    <PageHeading title={title} titleKey={titleKey} />
                    {children}
                </ShellMain>
            </div>
        </div>
    );
}
