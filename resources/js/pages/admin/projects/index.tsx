import { Head } from '@inertiajs/react';
import { ComingSoon } from '@/components/shell/coming-soon';
import { useTranslation } from '@/hooks/use-translation';
import type { PageLayoutProps } from '@/types';

// Route stub (task 06): manage projects (task 15).
// Replace the body, keep the route name (admin.projects.index) so the navigation keeps working.
export default function AdminProjectsIndex() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('shell.admin.projects')} />
            <ComingSoon />
        </>
    );
}

AdminProjectsIndex.layout = {
    titleKey: 'shell.admin.projects',
} satisfies PageLayoutProps;
