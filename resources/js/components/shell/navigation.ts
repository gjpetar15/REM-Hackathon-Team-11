import type { InertiaLinkProps } from '@inertiajs/react';
import {
    BarChart3,
    Building2,
    ClipboardCheck,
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
import { toUrl } from '@/lib/utils';
import { dashboard } from '@/routes';
import { index as adminAccessRequests } from '@/routes/admin/access-requests';
import { index as adminAuditLog } from '@/routes/admin/audit-log';
import { index as adminCategories } from '@/routes/admin/categories';
import { index as adminPlans } from '@/routes/admin/plans';
import { index as adminProjects } from '@/routes/admin/projects';
import { index as adminUpdates } from '@/routes/admin/updates';
import { index as adminUsers } from '@/routes/admin/users';
import { index as analytics } from '@/routes/analytics';
import { index as investments } from '@/routes/investments';
import { show as profile } from '@/routes/profile';
import { index as projects } from '@/routes/projects';

export type ShellNavItem = {
    key: string;
    /** English source text, translated with t() (Macedonian in lang/mk.json). */
    labelKey: string;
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
        labelKey: 'Home',
        href: dashboard(),
        icon: Home,
        exact: true,
    },
    {
        key: 'investments',
        labelKey: 'Investments',
        href: investments(),
        icon: Wallet,
    },
    {
        key: 'projects',
        labelKey: 'Projects',
        href: projects(),
        icon: Building2,
    },
    {
        key: 'analytics',
        labelKey: 'Analytics',
        href: analytics(),
        icon: BarChart3,
    },
    {
        key: 'profile',
        labelKey: 'Profile',
        href: profile(),
        icon: User,
        alsoActiveOn: ['/settings'],
    },
];

/** The admin sidebar. "accessRequests" carries the pending-count badge. */
export const adminNavItems: ShellNavItem[] = [
    {
        key: 'accessRequests',
        labelKey: 'Access requests',
        href: adminAccessRequests(),
        icon: UserCheck,
    },
    {
        key: 'users',
        labelKey: 'Users',
        href: adminUsers(),
        icon: Users,
    },
    {
        key: 'plans',
        labelKey: 'Plan reviews',
        href: adminPlans(),
        icon: ClipboardCheck,
    },
    {
        key: 'categories',
        labelKey: 'Categories',
        href: adminCategories(),
        icon: Tags,
    },
    {
        key: 'projects',
        labelKey: 'Projects',
        href: adminProjects(),
        icon: FolderKanban,
    },
    {
        key: 'updates',
        labelKey: 'Updates',
        href: adminUpdates(),
        icon: Megaphone,
    },
    {
        key: 'auditLog',
        labelKey: 'Audit log',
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
