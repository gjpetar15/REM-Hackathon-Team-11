import { Head, Link, setLayoutProps } from '@inertiajs/react';
import { ArrowRight, EyeOff, MapPin } from 'lucide-react';
import type {
    ProjectDetail,
    ProjectUpdateItem,
} from '@/components/projects/detail-types';
import { OUTCOME_LABELS } from '@/components/projects/detail-types';
import { KeyFigures } from '@/components/projects/key-figures';
import { LifecycleStepper } from '@/components/projects/lifecycle-stepper';
import { ProjectHero } from '@/components/projects/project-hero';
import { UpdatesTimeline } from '@/components/projects/updates-timeline';
import { Disclaimer } from '@/components/shared/disclaimer';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/lib/i18n';
import { useProjectsListUrl } from '@/lib/projects-list-url';
import { allocate } from '@/routes/investments';
import { index as projectsIndex } from '@/routes/projects';

type Props = {
    project: ProjectDetail;
    updates: ProjectUpdateItem[];
};

/**
 * Project detail (task 11, Figma 06). On phones the sections follow the
 * Figma order (hero, key figures, phase, about, news); from 1024px the
 * figures and the phase move to a sticky column on the right.
 */
export default function ProjectShow({ project, updates }: Props) {
    const { t } = useTranslation();
    const backHref = useProjectsListUrl(projectsIndex.url());
    const completed = project.status === 'completed';

    // The project name is the page heading. No static titleKey on purpose:
    // the investor layout lets a titleKey win over this dynamic title.
    setLayoutProps({ title: project.name });

    const statusLabel = completed
        ? `${t('Completed')} · ${t(OUTCOME_LABELS[project.outcome ?? 'realized'])}`
        : `${t('Active')} · ${t(project.stage_label ?? 'In progress')}`;

    return (
        <>
            <Head title={project.name} />

            <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8">
                <div className="contents lg:flex lg:flex-col lg:gap-6">
                    <ProjectHero
                        className="order-1 lg:order-none"
                        name={project.name}
                        coverUrl={project.cover_image_url}
                        galleryUrls={project.gallery_urls}
                        statusLabel={statusLabel}
                        completed={completed}
                        backHref={backHref}
                    />

                    <div className="order-2 grid gap-3 lg:order-none">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                            <span className="rounded-full bg-ivory-100 px-3 py-1 text-xs font-medium text-ink-700">
                                {project.category}
                            </span>
                            {project.location && (
                                <span className="flex items-center gap-1.5 text-sm text-ink-500">
                                    <MapPin
                                        aria-hidden
                                        className="size-4 shrink-0"
                                    />
                                    {project.location}
                                </span>
                            )}
                        </div>

                        {!project.is_published && (
                            <p
                                role="note"
                                className="flex items-start gap-2 rounded-xl border border-warning-600/40 bg-warning-100 p-3 text-sm text-ink-700"
                            >
                                <EyeOff
                                    aria-hidden
                                    className="mt-0.5 size-4 shrink-0 text-warning-600"
                                />
                                {t(
                                    'This project is not published yet. Only admins can see it.',
                                )}
                            </p>
                        )}
                    </div>

                    {project.description && (
                        <section
                            aria-labelledby="about-heading"
                            className="order-5 grid gap-2 lg:order-none"
                        >
                            <h2
                                id="about-heading"
                                className="font-display text-xl text-navy-900"
                            >
                                {t('About the project')}
                            </h2>
                            <p className="text-sm leading-relaxed whitespace-pre-line text-ink-700">
                                {project.description}
                            </p>
                        </section>
                    )}

                    <UpdatesTimeline
                        className="order-6 lg:order-none"
                        updates={updates}
                    />
                </div>

                <div className="contents lg:sticky lg:top-6 lg:flex lg:flex-col lg:gap-6">
                    <KeyFigures
                        className="order-3 lg:order-none"
                        project={project}
                    />

                    {/* Task 18: open the allocation guide with this project ticked. */}
                    {!completed && (
                        <Button
                            asChild
                            size="lg"
                            className="order-3 min-h-12 lg:order-none"
                        >
                            <Link
                                href={allocate({
                                    query: { project: project.slug },
                                })}
                            >
                                {t('Allocate to this project')}
                                <ArrowRight aria-hidden />
                            </Link>
                        </Button>
                    )}

                    {project.stage && (
                        <LifecycleStepper
                            className="order-4 lg:order-none"
                            stage={project.stage}
                            completed={completed}
                            progressPct={project.progress_pct}
                        />
                    )}

                    <Disclaimer className="order-7 rounded-xl bg-ivory-100 p-3 lg:order-none">
                        {project.figure_type === 'simulated'
                            ? t(
                                  'All figures for this project are simulated for the demo and are not a guaranteed return.',
                              )
                            : t(
                                  'Target figures are goals, not guarantees. Historical returns are not a guarantee of future results.',
                              )}
                    </Disclaimer>
                </div>
            </div>
        </>
    );
}
