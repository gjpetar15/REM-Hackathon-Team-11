import type { Locale } from '@/lib/i18n';
import type { Auth } from '@/types/auth';
import type { AdminNav, FlashToast, PageLayoutProps } from '@/types/ui';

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
            adminNav: AdminNav | null;
            /** Unread in-app notifications: the dot on the bell (task 18). */
            notificationsUnread: number;
            [key: string]: unknown;
        };
        layoutProps: PageLayoutProps;
        flashDataType: {
            toast?: FlashToast;
            /** The invitation link, shown once to the admin (task 18). */
            invitation?: { url: string; expiresAt: string; emailSent: boolean };
            /** Set right after signing in: the shell plays the entrance doors once. */
            entrance?: boolean;
        };
    }
}
