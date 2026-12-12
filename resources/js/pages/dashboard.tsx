import { Head } from '@inertiajs/react';
import { ComingSoon } from '@/components/shell/coming-soon';
import { useTranslation } from '@/lib/i18n';
import type { PageLayoutProps } from '@/types';

// Investor home (route "dashboard"). Route stub (task 06): the home feature
// replaces the body; keep the route name, Fortify redirects here after login.
export default function Dashboard() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Home')} />
            <ComingSoon />
        </>
    );
}

Dashboard.layout = {
    titleKey: 'Home',
} satisfies PageLayoutProps;
