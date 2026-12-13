import { Link, router, usePage } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import { KeyRound, LogOut } from 'lucide-react';
import type { ReactNode } from 'react';
import LanguageSwitch from '@/components/language-switch';
import { ConfirmationsMenu } from '@/components/notifications/confirmations-menu';
import { RemLogo } from '@/components/shell/rem-logo';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useInitials } from '@/hooks/use-initials';
import { useTranslation } from '@/lib/i18n';
import { logout } from '@/routes';
import { edit as editSecurity } from '@/routes/security';

type Props = {
    /** "Admin panel". */
    subtitle: string;
    /** Where the logo (shown on mobile) links to. */
    homeHref: NonNullable<InertiaLinkProps['href']>;
    /** Extra control before the logo on mobile, e.g. the admin menu button. */
    leading?: ReactNode;
};

/** The avatar: the admin's name, password & security, and sign-out. */
function AccountMenu() {
    const { auth } = usePage().props;
    const { t } = useTranslation();
    const getInitials = useInitials();
    const user = auth.user;

    if (!user) {
        return null;
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                    <span
                        aria-hidden
                        className="flex size-9 items-center justify-center rounded-full bg-navy-900 text-xs font-semibold text-champagne-300"
                    >
                        {getInitials(user.name)}
                    </span>
                    <span className="sr-only">{t('Your account')}</span>
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                sideOffset={8}
                collisionPadding={8}
                className="w-64 rounded-xl border-line bg-card p-1.5"
            >
                <DropdownMenuLabel className="grid gap-0.5 px-2.5 py-2 font-normal">
                    <span className="truncate text-sm font-semibold text-navy-900">
                        {user.name}
                    </span>
                    <span className="truncate text-xs text-ink-500">
                        {user.email}
                    </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    asChild
                    className="min-h-10 gap-2.5 rounded-lg px-2.5"
                >
                    <Link href={editSecurity()}>
                        <KeyRound aria-hidden />
                        {t('Password and security')}
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                    asChild
                    className="min-h-10 gap-2.5 rounded-lg px-2.5"
                >
                    <Link
                        href={logout()}
                        as="button"
                        onClick={() => router.flushAll()}
                        className="w-full"
                    >
                        <LogOut aria-hidden />
                        {t('Log out')}
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

/**
 * Top bar of the admin area: on phones the menu button, logo, bell and
 * account menu in one row (the language switch is in the menu); from 768px
 * the portal name, language switch, bell and account menu (the sidebar shows
 * the logo).
 */
export function ShellHeader({ subtitle, homeHref, leading }: Props) {
    return (
        <header className="sticky top-0 z-30 border-b border-line bg-ivory-50/95 backdrop-blur supports-[backdrop-filter]:bg-ivory-50/80">
            <div className="flex h-16 items-center gap-2 px-4 md:px-8">
                {leading}

                <Link
                    href={homeHref}
                    className="min-w-0 rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:hidden"
                >
                    {/* Below 340px only the icon; the name stays for screen readers. */}
                    <RemLogo wordmarkClassName="max-[339px]:sr-only" />
                </Link>

                <span className="hidden min-w-0 truncate text-sm font-medium text-ink-700 md:block">
                    {subtitle}
                </span>

                <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
                    <LanguageSwitch tone="light" className="hidden md:flex" />

                    {/* Task 18: for admins the bell lists allocations waiting for REM. */}
                    <ConfirmationsMenu />

                    <AccountMenu />
                </div>
            </div>
        </header>
    );
}
