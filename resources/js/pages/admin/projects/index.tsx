import { Head, Link, router } from '@inertiajs/react';
import { Plus, SquarePen } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import {
    AdminPagination,
    type AdminPaginator,
} from '@/components/admin/pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import {
    index as projectsIndex,
    create as createProject,
    edit as editProject,
    publish as togglePublish,
} from '@/routes/admin/projects';
import { create as createUpdate } from '@/routes/admin/updates';
import type { PageLayoutProps } from '@/types';

type Project = {
    id: number;
    name: string;
    slug: string;
    category: string;
    status: 'active' | 'completed';
    isPublished: boolean;
    progressPct: number;
    coverImageUrl: string | null;
};

type Props = {
    projects: AdminPaginator<Project>;
    categories: { id: number; name: string }[];
    filters: {
        search: string;
        categoryId: string;
        status: string;
        published: string;
    };
};

export default function AdminProjectsIndex({
    projects,
    categories,
    filters,
}: Props) {
    const { t } = useTranslation();
    const { formatPercent } = useFormat();
    const [search, setSearch] = useState(filters.search);
    const [categoryId, setCategoryId] = useState(filters.categoryId);
    const [status, setStatus] = useState(filters.status);
    const [published, setPublished] = useState(filters.published);

    const visit = (
        nextSearch = search,
        nextCategoryId = categoryId,
        nextStatus = status,
        nextPublished = published,
    ) => {
        router.get(
            projectsIndex.url(),
            {
                search: nextSearch.trim() || undefined,
                category_id: nextCategoryId || undefined,
                status: nextStatus || undefined,
                published: nextPublished || undefined,
            },
            { preserveScroll: true, preserveState: true, replace: true },
        );
    };

    const searchProjects = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        visit();
    };

    return (
        <>
            <Head title={t('Projects')} />
            <section className="grid gap-4">
                <div className="flex justify-end">
                    <Button asChild>
                        <Link href={createProject().url}>
                            <Plus aria-hidden />
                            {t('Create project')}
                        </Link>
                    </Button>
                </div>
                <form
                    onSubmit={searchProjects}
                    className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(12rem,1fr)_12rem_10rem_12rem_auto]"
                >
                    <label>
                        <span className="sr-only">{t('Search projects')}</span>
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={t('Search by name or location')}
                        />
                    </label>
                    <label>
                        <span className="sr-only">
                            {t('Filter by category')}
                        </span>
                        <select
                            value={categoryId}
                            onChange={(event) => {
                                setCategoryId(event.target.value);
                                visit(search, event.target.value);
                            }}
                            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                        >
                            <option value="">{t('All categories')}</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        <span className="sr-only">{t('Filter by status')}</span>
                        <select
                            value={status}
                            onChange={(event) => {
                                setStatus(event.target.value);
                                visit(search, categoryId, event.target.value);
                            }}
                            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                        >
                            <option value="">{t('All statuses')}</option>
                            <option value="active">{t('Active')}</option>
                            <option value="completed">{t('Completed')}</option>
                        </select>
                    </label>
                    <label>
                        <span className="sr-only">
                            {t('Publication status')}
                        </span>
                        <select
                            value={published}
                            onChange={(event) => {
                                setPublished(event.target.value);
                                visit(
                                    search,
                                    categoryId,
                                    status,
                                    event.target.value,
                                );
                            }}
                            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                        >
                            <option value="">
                                {t('All publication states')}
                            </option>
                            <option value="1">{t('Published')}</option>
                            <option value="0">{t('Unpublished')}</option>
                        </select>
                    </label>
                    <Button type="submit" variant="outline">
                        {t('Search')}
                    </Button>
                </form>

                {projects.data.length === 0 ? (
                    <div className="rounded-xl border border-line bg-card p-8 text-center">
                        <h2 className="font-medium text-navy-900">
                            {t('No projects found')}
                        </h2>
                        <p className="mt-1 text-sm text-ink-500">
                            {t('Create a project or change the filters.')}
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto rounded-xl border border-line bg-card">
                            <table className="stack-table w-full min-w-[980px] text-left text-sm">
                                <thead className="border-b border-line bg-ivory-50 text-xs font-semibold tracking-wide text-ink-500 uppercase">
                                    <tr>
                                        <th className="px-4 py-3">
                                            {t('Project')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Category')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Status')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Progress')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Publication status')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Actions')}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line">
                                    {projects.data.map((project) => (
                                        <tr
                                            key={project.id}
                                            className="align-middle"
                                        >
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    {project.coverImageUrl ? (
                                                        <img
                                                            src={
                                                                project.coverImageUrl
                                                            }
                                                            alt=""
                                                            className="size-12 rounded-md object-cover"
                                                        />
                                                    ) : (
                                                        <div className="size-12 rounded-md bg-ivory-100" />
                                                    )}
                                                    <div>
                                                        <p className="font-medium text-navy-900">
                                                            {project.name}
                                                        </p>
                                                        <p className="text-xs text-ink-500">
                                                            {project.slug}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td
                                                data-label={t('Category')}
                                                className="px-4 py-3"
                                            >
                                                {project.category}
                                            </td>
                                            <td
                                                data-label={t('Status')}
                                                className="px-4 py-3"
                                            >
                                                {t(
                                                    project.status === 'active'
                                                        ? 'Active'
                                                        : 'Completed',
                                                )}
                                            </td>
                                            <td
                                                data-label={t('Progress')}
                                                className="px-4 py-3"
                                            >
                                                {formatPercent(
                                                    project.progressPct,
                                                )}
                                            </td>
                                            <td
                                                data-label={t(
                                                    'Publication status',
                                                )}
                                                className="px-4 py-3"
                                            >
                                                {project.isPublished
                                                    ? t('Published')
                                                    : t('Unpublished')}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex flex-wrap gap-2 pt-1 md:pt-0">
                                                    <Button
                                                        asChild
                                                        size="sm"
                                                        variant="outline"
                                                    >
                                                        <Link
                                                            href={
                                                                editProject(
                                                                    project.id,
                                                                ).url
                                                            }
                                                        >
                                                            <SquarePen
                                                                aria-hidden
                                                            />
                                                            {t('Edit')}
                                                        </Link>
                                                    </Button>
                                                    <Button
                                                        asChild
                                                        size="sm"
                                                        variant="outline"
                                                    >
                                                        <Link
                                                            href={
                                                                createUpdate({
                                                                    query: {
                                                                        project_id:
                                                                            project.id,
                                                                    },
                                                                }).url
                                                            }
                                                        >
                                                            {t('Add update')}
                                                        </Link>
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            router.patch(
                                                                togglePublish(
                                                                    project.id,
                                                                ).url,
                                                                {},
                                                                {
                                                                    preserveScroll: true,
                                                                },
                                                            )
                                                        }
                                                    >
                                                        {project.isPublished
                                                            ? t('Unpublish')
                                                            : t('Publish')}
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <AdminPagination paginator={projects} />
                    </>
                )}
            </section>
        </>
    );
}

AdminProjectsIndex.layout = {
    titleKey: 'Projects',
} satisfies PageLayoutProps;
