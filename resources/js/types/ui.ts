import type { ReactNode } from 'react';
import type { BreadcrumbItem } from '@/types/navigation';

export type AppLayoutProps = {
    children: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
};

export type AppVariant = 'header' | 'sidebar';

export type FlashToast = {
    type: 'success' | 'info' | 'warning' | 'error';
    message: string;
};

export type AuthLayoutProps = {
    children?: ReactNode;
    name?: string;
    title?: string;
    description?: string;
};

/**
 * Props a page passes to the investor / admin layout (task 06):
 *
 *   Investments.layout = { titleKey: 'Investments' } satisfies PageLayoutProps;
 */
export type PageLayoutProps = {
    /** Page title as English source text; the layout translates it with t(). */
    titleKey?: string;
    /** An already translated title (e.g. a project name), for pages without a titleKey. */
    title?: string;
    /** Subtitle, used by the auth layout. */
    description?: string;
    breadcrumbs?: BreadcrumbItem[];
};

/** Badge counts for the admin sidebar (shared on admin pages only). */
export type AdminNav = {
    /** Allocations waiting for REM's confirmation (task 18). */
    pendingAllocations: number;
};
