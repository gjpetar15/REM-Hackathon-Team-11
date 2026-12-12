import { Head } from '@inertiajs/react';
import { ComingSoon } from '@/components/shell/coming-soon';
import { useTranslation } from '@/lib/i18n';
import type { PageLayoutProps } from '@/types';

// Route stub (task 06): published REM projects.
// Replace the body, keep the route name (projects.index) so the navigation keeps working.
export default function ProjectsIndex() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Projects')} />
            <ComingSoon />
        </>
    );
}

ProjectsIndex.layout = {
    titleKey: 'Projects',
} satisfies PageLayoutProps;
