import { Head } from '@inertiajs/react';
import { ComingSoon } from '@/components/shell/coming-soon';
import { useTranslation } from '@/lib/i18n';
import type { PageLayoutProps } from '@/types';

// Route stub (task 06): the investor's plan and allocations.
// Replace the body, keep the route name (investments.index) so the navigation keeps working.
export default function InvestmentsIndex() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Investments')} />
            <ComingSoon />
        </>
    );
}

InvestmentsIndex.layout = {
    titleKey: 'Investments',
} satisfies PageLayoutProps;
