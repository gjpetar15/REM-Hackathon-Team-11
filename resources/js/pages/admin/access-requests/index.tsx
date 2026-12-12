import { Head } from '@inertiajs/react';
import { ComingSoon } from '@/components/shell/coming-soon';
import { useTranslation } from '@/hooks/use-translation';
import type { PageLayoutProps } from '@/types';

// Route stub (task 06): approve or decline sign-ups (task 14).
// Replace the body, keep the route name (admin.access-requests.index) so the navigation keeps working.
export default function AdminAccessRequestsIndex() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('shell.admin.accessRequests')} />
            <ComingSoon />
        </>
    );
}

AdminAccessRequestsIndex.layout = {
    titleKey: 'shell.admin.accessRequests',
} satisfies PageLayoutProps;
