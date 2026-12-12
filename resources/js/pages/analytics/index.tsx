import { Head } from '@inertiajs/react';
import { ComingSoon } from '@/components/shell/coming-soon';
import { useTranslation } from '@/lib/i18n';
import type { PageLayoutProps } from '@/types';

// Route stub (task 06): portfolio analytics and charts.
// Replace the body, keep the route name (analytics.index) so the navigation keeps working.
export default function AnalyticsIndex() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Analytics')} />
            <ComingSoon />
        </>
    );
}

AnalyticsIndex.layout = {
    titleKey: 'Analytics',
} satisfies PageLayoutProps;
