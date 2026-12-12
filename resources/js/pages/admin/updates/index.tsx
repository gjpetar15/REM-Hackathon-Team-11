import { Head } from '@inertiajs/react';
import { ComingSoon } from '@/components/shell/coming-soon';
import { useTranslation } from '@/hooks/use-translation';
import type { PageLayoutProps } from '@/types';

// Route stub (task 06): project updates (task 15).
// Replace the body, keep the route name (admin.updates.index) so the navigation keeps working.
export default function AdminUpdatesIndex() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('shell.admin.updates')} />
            <ComingSoon />
        </>
    );
}

AdminUpdatesIndex.layout = {
    titleKey: 'shell.admin.updates',
} satisfies PageLayoutProps;
