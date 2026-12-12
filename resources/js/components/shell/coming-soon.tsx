import { Hammer } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { useTranslation } from '@/lib/i18n';

/** Body of a route stub until its feature task replaces the page. */
export function ComingSoon() {
    const { t } = useTranslation();

    return (
        <EmptyState
            icon={Hammer}
            title={t('This page is being built')}
            description={t(
                'The navigation and the route are ready; the team that owns this feature adds the content.',
            )}
        />
    );
}
