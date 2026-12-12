import type { Locale } from '@/lib/i18n';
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
            locale: Locale;
            translations: Record<string, string>;
            sidebarOpen: boolean;
            demoMode: boolean;
            adminNav: AdminNav | null;
            [key: string]: unknown;
        };
        layoutProps: PageLayoutProps;
    }
}
