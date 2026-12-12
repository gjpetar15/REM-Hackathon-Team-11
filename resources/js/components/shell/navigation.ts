import type { InertiaLinkProps } from '@inertiajs/react';
import {
    BarChart3,
    Building2,
    ClipboardList,
    FolderKanban,
    History,
    Home,
    Megaphone,
    Tags,
    User,
    UserCheck,
    Users,
    Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { TranslationKey } from '@/i18n';
import { toUrl } from '@/lib/utils';
import { dashboard } from '@/routes';
import { index as adminAccessRequests } from '@/routes/admin/access-requests';
import { index as adminAuditLog } from '@/routes/admin/audit-log';
import { index as adminCategories } from '@/routes/admin/categories';
import { index as adminProjects } from '@/routes/admin/projects';
import { index as adminUpdates } from '@/routes/admin/updates';
import { index as adminUsers } from '@/routes/admin/users';
import { index as analytics } from '@/routes/analytics';
import { index as investments } from '@/routes/investments';
import { show as profile } from '@/routes/profile';
import { index as projects } from '@/routes/projects';

export type ShellNavItem = {
    key: string;
    labelKey: TranslationKey;
    href: NonNullable<InertiaLinkProps['href']>;
    icon: LucideIcon;
    /** Other URL prefixes that mark this item active (e.g. /settings for Profile). */
    alsoActiveOn?: string[];
    /** Only active on its exact URL, not on sub-pages. */
    exact?: boolean;
};

/** The five investor destinations (sidebar on desktop, bottom nav on mobile). */
export const investorNavItems: ShellNavItem[] = [
    {
        key: 'home',
        labelKey: 'shell.nav.home',
        href: dashboard(),
        icon: Home,
        exact: true,
    },
    {
        key: 'investments',
        labelKey: 'shell.nav.investments',
        href: investments(),
        icon: Wallet,
    },
    {
        key: 'projects',
        labelKey: 'shell.nav.projects',
        href: projects(),
        icon: Building2,
    },
    {
        key: 'analytics',
        labelKey: 'shell.nav.analytics',
        href: analytics(),
        icon: BarChart3,
    },
    {
        key: 'profile',
        labelKey: 'shell.nav.profile',
        href: profile(),
        icon: User,
        alsoActiveOn: ['/settings'],
    },
];

/** The admin sidebar. "accessRequests" carries the pending-count badge. */
export const adminNavItems: ShellNavItem[] = [
    {
        key: 'accessRequests',
        labelKey: 'shell.admin.accessRequests',
        href: adminAccessRequests(),
        icon: UserCheck,
    },
    {
        key: 'users',
        labelKey: 'shell.admin.users',
        href: adminUsers(),
        icon: Users,
    },
    {
        key: 'categories',
        labelKey: 'shell.admin.categories',
        href: adminCategories(),
        icon: Tags,
    },
    {
        key: 'projects',
        labelKey: 'shell.admin.projects',
        href: adminProjects(),
        icon: FolderKanban,
    },
    {
        key: 'updates',
        labelKey: 'shell.admin.updates',
        href: adminUpdates(),
        icon: Megaphone,
    },
    {
        key: 'auditLog',
        labelKey: 'shell.admin.auditLog',
        href: adminAuditLog(),
        icon: History,
    },
];

export const adminOverviewIcon = ClipboardList;

export function isNavItemActive(item: ShellNavItem, currentPath: string) {
    const path = toUrl(item.href);
    const matches = (prefix: string) =>
        currentPath === prefix || currentPath.startsWith(`${prefix}/`);

    if (item.exact) {
        return currentPath === path;
    }

    return matches(path) || (item.alsoActiveOn ?? []).some(matches);
}
