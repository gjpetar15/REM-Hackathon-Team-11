import { Head, Link, router, usePage } from '@inertiajs/react';
import { Building2, Search, SlidersHorizontal } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ProjectCard } from '@/components/projects/project-card';
import type { ProjectCardData } from '@/components/projects/project-card';
import { EmptyState } from '@/components/shared/empty-state';
import { Expand } from '@/components/shared/expand';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from '@/lib/i18n';
import { staggerIn } from '@/lib/motion';
import { useRememberProjectsListUrl } from '@/lib/projects-list-url';
import { cn } from '@/lib/utils';
import { index as projectsIndex } from '@/routes/projects';
import type { PageLayoutProps } from '@/types';

type ProjectPage = {
    data: ProjectCardData[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
    total: number;
};

type CategoryOption = {
    slug: string;
    name: string;
};

type Props = {
    projects: ProjectPage;
    counts: { active: number; completed: number };
    categories: CategoryOption[];
    filters: {
        status: 'active' | 'completed';
        q: string;
        category: string;
    };
};

function ProjectsSkeleton() {
    const { t } = useTranslation();

    return (
        <div
            role="status"
            aria-label={t('Loading projects')}
            aria-live="polite"
            className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
        >
            {Array.from({ length: 6 }, (_, index) => (
                <div
                    key={index}
                    className="overflow-hidden rounded-lg border border-line bg-card"
                >
                    <Skeleton className="aspect-video w-full rounded-none" />
                    <div className="grid gap-4 p-4">
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-9 w-full" />
                    </div>
                </div>
            ))}
        </div>
    );
}

function projectsUrl(
    status: 'active' | 'completed',
    q: string,
    category: string,
): string {
    const query = new URLSearchParams({ status });

    if (q.trim()) {
        query.set('q', q.trim());
    }

    if (category) {
        query.set('category', category);
    }

    return `${projectsIndex.url()}?${query.toString()}`;
}

export default function ProjectsIndex({
    projects,
    counts,
    categories,
    filters,
}: Props) {
    const { t } = useTranslation();
    // Task 11: "Back to projects" on a project page returns to this exact list.
    useRememberProjectsListUrl(usePage().url);
    const [search, setSearch] = useState(filters.q);
    const [category, setCategory] = useState(filters.category);
    const [filtersExpanded, setFiltersExpanded] = useState(true);
    const [loading, setLoading] = useState(false);
    // The tab the visitor just picked: the switch moves before the list arrives.
    const [pendingStatus, setPendingStatus] = useState<
        'active' | 'completed' | null
    >(null);
    const shownStatus = pendingStatus ?? filters.status;
    // Bumped after every reload of the list, so its new cards rise in.
    const [listVersion, setListVersion] = useState(0);
    const gridRef = useRef<HTMLDivElement>(null);

    const finishLoading = () => {
        setLoading(false);
        setPendingStatus(null);
        setListVersion((version) => version + 1);
    };

    useLayoutEffect(() => {
        // The first list comes in with the page itself (ShellMain).
        if (listVersion === 0 || !gridRef.current) {
            return;
        }

        const animations = staggerIn(Array.from(gridRef.current.children), {
            distance: 10,
            step: 45,
            maxSteps: 6,
        });

        return () => animations.forEach((animation) => animation.cancel());
    }, [listVersion]);

    useEffect(() => {
        setSearch(filters.q);
        setCategory(filters.category);
    }, [filters.q, filters.category]);

    const visit = (
        status: 'active' | 'completed',
        nextCategory = category,
        nextSearch = search,
    ) => {
        setLoading(true);
        router.get(
            projectsIndex.url(),
            {
                status,
                q: nextSearch.trim() || undefined,
                category: nextCategory || undefined,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onFinish: finishLoading,
            },
        );
    };

    const submitSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        visit(filters.status);
    };

    return (
        <>
            <Head title={t('Projects')} />
            <section
                aria-label={t('Projects')}
                aria-busy={loading}
                className="grid gap-3 md:gap-5"
            >
                <form
                    role="search"
                    onSubmit={submitSearch}
                    className="relative"
                >
                    <label htmlFor="project-search" className="sr-only">
                        {t('Search by name or location')}
                    </label>
                    <Search
                        aria-hidden
                        className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-500"
                    />
                    <Input
                        id="project-search"
                        value={search}
                        onChange={(event) =>
                            setSearch(event.currentTarget.value)
                        }
                        placeholder={t('Search by name or location')}
                        className="h-11 rounded-xl border-line bg-card pr-12 pl-11 shadow-sm placeholder:text-ink-400"
                    />
                    <button
                        type="button"
                        aria-label={t(
                            filtersExpanded
                                ? 'Hide category filters'
                                : 'Show category filters',
                        )}
                        aria-expanded={filtersExpanded}
                        aria-controls="project-category-filters"
                        onClick={() =>
                            setFiltersExpanded((expanded) => !expanded)
                        }
                        className="text-ink-600 absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md hover:bg-ivory-100 focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:outline-none"
                    >
                        <SlidersHorizontal aria-hidden className="size-4" />
                    </button>
                    <button type="submit" className="sr-only">
                        {t('Search')}
                    </button>
                </form>

                <Expand open={filtersExpanded}>
                    <div
                        id="project-category-filters"
                        role="group"
                        aria-label={t('Filter by category')}
                        className="flex flex-wrap gap-2"
                    >
                        <Link
                            href={projectsUrl(filters.status, filters.q, '')}
                            onStart={() => setLoading(true)}
                            onFinish={finishLoading}
                            aria-current={!category ? 'page' : undefined}
                            className={cn(
                                'max-w-full rounded-full border px-4 py-2 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:outline-none',
                                !category
                                    ? 'border-navy-900 bg-navy-900 text-white'
                                    : 'hover:border-navy-300 border-line bg-card text-ink-700',
                            )}
                        >
                            {t('All')}
                        </Link>
                        {categories.map((option) => {
                            const selected = category === option.slug;

                            return (
                                <Link
                                    key={option.slug}
                                    href={projectsUrl(
                                        filters.status,
                                        filters.q,
                                        option.slug,
                                    )}
                                    onStart={() => setLoading(true)}
                                    onFinish={finishLoading}
                                    aria-current={selected ? 'page' : undefined}
                                    className={cn(
                                        'max-w-full rounded-full border px-4 py-2 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:outline-none',
                                        selected
                                            ? 'border-navy-900 bg-navy-900 text-white'
                                            : 'hover:border-navy-300 border-line bg-card text-ink-700',
                                    )}
                                >
                                    {option.name}
                                </Link>
                            );
                        })}
                    </div>
                </Expand>

                <div className="relative flex rounded-full bg-ivory-200 p-1">
                    {/* The white pill slides to the chosen tab. */}
                    <span
                        aria-hidden
                        className={cn(
                            'absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-card shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.3,0.7,0.2,1)] motion-reduce:transition-none',
                            shownStatus === 'completed' && 'translate-x-full',
                        )}
                    />
                    {(['active', 'completed'] as const).map((status) => {
                        const selected = filters.status === status;
                        const shown = shownStatus === status;
                        const label =
                            status === 'active'
                                ? t('Active (:count)', {
                                      count: counts.active,
                                  })
                                : t('Completed (:count)', {
                                      count: counts.completed,
                                  });

                        return (
                            <Link
                                key={status}
                                href={projectsUrl(status, filters.q, category)}
                                onClick={() => setPendingStatus(status)}
                                onStart={() => setLoading(true)}
                                onFinish={finishLoading}
                                aria-current={selected ? 'page' : undefined}
                                className={cn(
                                    'relative flex min-h-10 flex-1 items-center justify-center rounded-full px-4 text-sm font-semibold transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:outline-none',
                                    shown
                                        ? 'text-navy-900'
                                        : 'text-ink-500 hover:text-navy-900',
                                )}
                            >
                                {label}
                            </Link>
                        );
                    })}
                </div>

                {loading ? (
                    <ProjectsSkeleton />
                ) : projects.data.length === 0 ? (
                    <EmptyState
                        icon={Building2}
                        title={t('No projects found')}
                        description={t(
                            'Try changing the search or category filter.',
                        )}
                        action={
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setSearch('');
                                    setCategory('');
                                    visit(filters.status, '', '');
                                }}
                            >
                                {t('Clear filters')}
                            </Button>
                        }
                    />
                ) : (
                    <>
                        <div
                            ref={gridRef}
                            className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
                        >
                            {projects.data.map((project) => (
                                <ProjectCard
                                    key={project.slug}
                                    project={project}
                                />
                            ))}
                        </div>
                        <p className="text-center text-xs text-ink-500">
                            {t(
                                filters.status === 'active'
                                    ? 'Showing :shown of :total active projects'
                                    : 'Showing :shown of :total completed projects',
                                {
                                    shown: projects.data.length,
                                    total: counts[filters.status],
                                },
                            )}
                        </p>

                        {projects.last_page > 1 && (
                            <nav
                                aria-label={t('Project pages')}
                                className="flex items-center justify-between gap-4"
                            >
                                {projects.prev_page_url ? (
                                    <Link
                                        href={projects.prev_page_url}
                                        onStart={() => setLoading(true)}
                                        onFinish={finishLoading}
                                        className="text-sm font-medium text-navy-800 underline-offset-4 hover:underline"
                                    >
                                        {t('Previous')}
                                    </Link>
                                ) : (
                                    <span className="text-sm text-ink-400">
                                        {t('Previous')}
                                    </span>
                                )}
                                <span className="text-sm text-ink-500">
                                    {t('Page :current of :last', {
                                        current: projects.current_page,
                                        last: projects.last_page,
                                    })}
                                </span>
                                {projects.next_page_url ? (
                                    <Link
                                        href={projects.next_page_url}
                                        onStart={() => setLoading(true)}
                                        onFinish={finishLoading}
                                        className="text-sm font-medium text-navy-800 underline-offset-4 hover:underline"
                                    >
                                        {t('Next')}
                                    </Link>
                                ) : (
                                    <span className="text-sm text-ink-400">
                                        {t('Next')}
                                    </span>
                                )}
                            </nav>
                        )}
                    </>
                )}
            </section>
        </>
    );
}

ProjectsIndex.layout = {
    titleKey: 'Projects',
} satisfies PageLayoutProps;
