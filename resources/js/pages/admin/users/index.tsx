import { Head } from '@inertiajs/react';
import { ComingSoon } from '@/components/shell/coming-soon';
import { useTranslation } from '@/hooks/use-translation';
import type { PageLayoutProps } from '@/types';

// Route stub (task 06): users and investment plans (task 14).
// Replace the body, keep the route name (admin.users.index) so the navigation keeps working.
export default function AdminUsersIndex() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('shell.admin.users')} />
            <ComingSoon />
        </>
    );
}

AdminUsersIndex.layout = {
    titleKey: 'shell.admin.users',
} satisfies PageLayoutProps;
