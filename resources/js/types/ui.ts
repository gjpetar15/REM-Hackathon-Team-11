import type { ReactNode } from 'react';
import type { TranslationKey } from '@/i18n';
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
 *   Investments.layout = { titleKey: 'shell.nav.investments' } satisfies PageLayoutProps;
 */
export type PageLayoutProps = {
    /** Translation key of the page title shown by the layout. */
    titleKey?: TranslationKey;
    /** An already translated title (e.g. a project name); wins over titleKey. */
    title?: string;
    /** Subtitle, used by the auth layout. */
    description?: string;
    breadcrumbs?: BreadcrumbItem[];
};

/** Badge counts for the admin sidebar (shared on admin pages only). */
export type AdminNav = {
    pendingAccessRequests: number;
};
