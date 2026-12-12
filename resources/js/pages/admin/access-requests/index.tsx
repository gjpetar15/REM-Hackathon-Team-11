import { Head } from '@inertiajs/react';
import { ComingSoon } from '@/components/shell/coming-soon';
import { useTranslation } from '@/lib/i18n';
import type { PageLayoutProps } from '@/types';

// Route stub (task 06): approve or decline sign-ups (task 14).
// Replace the body, keep the route name (admin.access-requests.index) so the navigation keeps working.
export default function AdminAccessRequestsIndex() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Access requests')} />
            <ComingSoon />
        </>
    );
}

AdminAccessRequestsIndex.layout = {
    titleKey: 'Access requests',
} satisfies PageLayoutProps;
