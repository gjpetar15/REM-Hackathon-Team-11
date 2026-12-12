import type { Locale } from '@/i18n';
import type { Auth } from '@/types/auth';
import type { AdminNav, PageLayoutProps } from '@/types/ui';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            sidebarOpen: boolean;
            locale: Locale;
            demoMode: boolean;
            adminNav: AdminNav | null;
            [key: string]: unknown;
        };
        layoutProps: PageLayoutProps;
    }
}
