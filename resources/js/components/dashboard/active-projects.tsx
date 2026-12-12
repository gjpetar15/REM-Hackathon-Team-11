import { ProjectCard } from '@/components/projects/project-card';
import type { ProjectCardData } from '@/components/projects/project-card';
import { SectionCard } from '@/components/dashboard/section-card';
import { useTranslation } from '@/lib/i18n';
import { index as projects } from '@/routes/projects';

/**
 * Three active projects with "All projects" (desktop design), using the
 * shared project card from the project browser.
 */
export function ActiveProjects({
    projects: items,
}: {
    projects: ProjectCardData[];
}) {
    const { t } = useTranslation();

    if (items.length === 0) {
        return null;
    }

    return (
        <SectionCard
            id="active-projects-heading"
            title={t('Active projects')}
            link={{ label: t('All projects'), href: projects() }}
            bare
        >
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {items.map((project) => (
                    <ProjectCard key={project.slug} project={project} />
                ))}
            </div>
        </SectionCard>
    );
}
