import { Hammer } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { useTranslation } from '@/hooks/use-translation';

/** Body of a route stub until its feature task replaces the page. */
export function ComingSoon() {
    const { t } = useTranslation();

    return (
        <EmptyState
            icon={Hammer}
            title={t('components.comingSoon.title')}
            description={t('components.comingSoon.description')}
        />
    );
}
