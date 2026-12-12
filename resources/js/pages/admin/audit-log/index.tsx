import { Head } from '@inertiajs/react';
import { ComingSoon } from '@/components/shell/coming-soon';
import { useTranslation } from '@/lib/i18n';
import type { PageLayoutProps } from '@/types';

// Route stub (task 06): who changed what (audit_logs).
// Replace the body, keep the route name (admin.audit-log.index) so the navigation keeps working.
export default function AdminAuditLogIndex() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Audit log')} />
            <ComingSoon />
        </>
    );
}

AdminAuditLogIndex.layout = {
    titleKey: 'Audit log',
} satisfies PageLayoutProps;
