import { Head } from '@inertiajs/react';
import { ComingSoon } from '@/components/shell/coming-soon';
import { useTranslation } from '@/lib/i18n';
import type { PageLayoutProps } from '@/types';

// Route stub (task 06): manage projects (task 15).
// Replace the body, keep the route name (admin.projects.index) so the navigation keeps working.
export default function AdminProjectsIndex() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Projects')} />
            <ComingSoon />
        </>
    );
}

AdminProjectsIndex.layout = {
    titleKey: 'Projects',
} satisfies PageLayoutProps;
