import { Link, router, usePage } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import { LogOut } from 'lucide-react';
import { useInitials } from '@/hooks/use-initials';
import { useTranslation } from '@/lib/i18n';
import { logout } from '@/routes';

type Props = {
    /** Where the name links to: the investor's profile, the admin's security page. */
    href: NonNullable<InertiaLinkProps['href']>;
    /** Line under the name (already translated). */
    subtitle: string;
    onNavigate?: () => void;
};

/**
 * Bottom of the navy sidebar: the signed-in user, linking to their account,
 * with a sign-out button right next to the name.
 */
export function SidebarAccount({ href, subtitle, onNavigate }: Props) {
    const { auth } = usePage().props;
    const { t } = useTranslation();
    const getInitials = useInitials();
    const user = auth.user;

    if (!user) {
        return null;
    }

    return (
        <div className="flex items-center gap-1 border-t border-navy-700 pt-3">
            <Link
                href={href}
                onClick={onNavigate}
                className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-md px-1 py-1 transition-colors hover:bg-navy-800 focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:outline-none"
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
                        {subtitle}
                    </span>
                </span>
            </Link>
            <Link
                href={logout()}
                as="button"
                onClick={() => router.flushAll()}
                data-test="sidebar-logout-button"
                title={t('Log out')}
                className="flex size-10 shrink-0 items-center justify-center rounded-full text-navy-100 transition-colors hover:bg-navy-800 hover:text-ivory-50 focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:outline-none"
            >
                <LogOut aria-hidden className="size-[1.125rem]" />
                <span className="sr-only">{t('Log out')}</span>
            </Link>
        </div>
    );
}
