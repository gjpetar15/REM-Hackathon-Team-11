import { Head, Link } from '@inertiajs/react';
import { SearchX } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { buttonVariants } from '@/components/ui/button';
import { useTranslation } from '@/lib/i18n';
import { useProjectsListUrl } from '@/lib/projects-list-url';
import { cn } from '@/lib/utils';
import { index as projectsIndex } from '@/routes/projects';
import type { PageLayoutProps } from '@/types';

/**
 * Answer (HTTP 404) for an unknown or unpublished project slug (task 11).
 * Deliberately the same for both, so a URL never reveals unpublished work.
 */
export default function ProjectNotFound() {
    const { t } = useTranslation();
    const backHref = useProjectsListUrl(projectsIndex.url());

    return (
        <>
            <Head title={t('Project not found')} />
            <EmptyState
                icon={SearchX}
                title={t('Project not found')}
                description={t(
                    'This project does not exist or is not available.',
                )}
                action={
                    <Link
                        href={backHref}
                        className={cn(
                            buttonVariants(),
                            'h-11 rounded-full bg-navy-900 px-6 text-white hover:bg-navy-800',
                        )}
                    >
                        {t('Back to projects')}
                    </Link>
                }
            />
        </>
    );
}

ProjectNotFound.layout = {
    titleKey: 'Projects',
} satisfies PageLayoutProps;
