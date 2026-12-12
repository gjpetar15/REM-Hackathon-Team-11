import { Head } from '@inertiajs/react';
import { ComingSoon } from '@/components/shell/coming-soon';
import { useTranslation } from '@/lib/i18n';
import type { PageLayoutProps } from '@/types';

export default function ProjectShow() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Project details')} />
            <ComingSoon />
        </>
    );
}

ProjectShow.layout = {
    titleKey: 'Project details',
} satisfies PageLayoutProps;
