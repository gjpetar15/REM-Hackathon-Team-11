import { Head, Link, router } from '@inertiajs/react';
import { Building2, Search } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { ProjectCard } from '@/components/projects/project-card';
import type { ProjectCardData } from '@/components/projects/project-card';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from '@/lib/i18n';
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
    const [search, setSearch] = useState(filters.q);
    const [category, setCategory] = useState(filters.category);
    const [loading, setLoading] = useState(false);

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
                onFinish: () => setLoading(false),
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
                className="grid gap-5"
            >
                <div className="flex flex-wrap gap-2 border-b border-line">
                    {(['active', 'completed'] as const).map((status) => {
                        const selected = filters.status === status;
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
                                onStart={() => setLoading(true)}
                                onFinish={() => setLoading(false)}
                                aria-current={selected ? 'page' : undefined}
                                className={cn(
                                    'border-b-2 px-4 py-3 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:outline-none',
                                    selected
                                        ? 'border-champagne-500 text-navy-900'
                                        : 'border-transparent text-ink-500 hover:text-navy-900',
                                )}
                            >
                                {label}
                            </Link>
                        );
                    })}
                </div>

                <form
                    role="search"
                    onSubmit={submitSearch}
                    className="grid gap-3 rounded-lg border border-line bg-card p-4 md:grid-cols-[minmax(12rem,1fr)_minmax(12rem,0.6fr)_auto] md:items-end"
                >
                    <label className="grid gap-1.5 text-sm font-medium text-ink-700">
                        {t('Search by name or location')}
                        <span className="relative">
                            <Search
                                aria-hidden
                                className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-500"
                            />
                            <Input
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.currentTarget.value)
                                }
                                placeholder={t('Search projects')}
                                className="pl-9"
                            />
                        </span>
                    </label>

                    <label className="grid gap-1.5 text-sm font-medium text-ink-700">
                        {t('Category')}
                        <select
                            value={category}
                            onChange={(event) => {
                                const nextCategory = event.currentTarget.value;
                                setCategory(nextCategory);
                                visit(filters.status, nextCategory);
                            }}
                            className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-champagne-500"
                        >
                            <option value="">{t('All categories')}</option>
                            {categories.map((option) => (
                                <option key={option.slug} value={option.slug}>
                                    {option.name}
                                </option>
                            ))}
                        </select>
                    </label>

                    <Button type="submit" disabled={loading}>
                        <Search aria-hidden />
                        {t('Search')}
                    </Button>
                </form>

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
                        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                            {projects.data.map((project) => (
                                <ProjectCard
                                    key={project.slug}
                                    project={project}
                                />
                            ))}
                        </div>

                        {projects.last_page > 1 && (
                            <nav
                                aria-label={t('Project pages')}
                                className="flex items-center justify-between gap-4"
                            >
                                {projects.prev_page_url ? (
                                    <Link
                                        href={projects.prev_page_url}
                                        onStart={() => setLoading(true)}
                                        onFinish={() => setLoading(false)}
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
                                        onFinish={() => setLoading(false)}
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
