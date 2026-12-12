import { Head } from '@inertiajs/react';
import { ComingSoon } from '@/components/shell/coming-soon';
import { useTranslation } from '@/hooks/use-translation';
import type { PageLayoutProps } from '@/types';

// Route stub (task 06): investment categories (task 15).
// Replace the body, keep the route name (admin.categories.index) so the navigation keeps working.
export default function AdminCategoriesIndex() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('shell.admin.categories')} />
            <ComingSoon />
        </>
    );
}

AdminCategoriesIndex.layout = {
    titleKey: 'shell.admin.categories',
} satisfies PageLayoutProps;
