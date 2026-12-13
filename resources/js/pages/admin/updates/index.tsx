import { Head, Link, router } from '@inertiajs/react';
import { Plus, SquarePen, Trash2 } from 'lucide-react';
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
    index as updatesIndex,
    create as createUpdate,
    edit as editUpdate,
    destroy as deleteUpdate,
} from '@/routes/admin/updates';
import type { PageLayoutProps } from '@/types';

type Update = {
    id: number;
    projectId: number;
    projectName: string;
    titleMk: string;
    titleEn: string | null;
    kind: string;
    publishedAt: string | null;
};
type Props = {
    updates: AdminPaginator<Update>;
    projects: { id: number; name: string }[];
    filters: { projectId: string; search: string };
};

export default function AdminUpdatesIndex({
    updates,
    projects,
    filters,
}: Props) {
    const { t } = useTranslation();
    const { formatDate } = useFormat();
    const [projectId, setProjectId] = useState(filters.projectId);
    const [search, setSearch] = useState(filters.search);

    const visit = (nextProjectId = projectId, nextSearch = search) => {
        router.get(
            updatesIndex.url(),
            {
                project_id: nextProjectId || undefined,
                search: nextSearch.trim() || undefined,
            },
            { preserveScroll: true, preserveState: true, replace: true },
        );
    };

    const searchUpdates = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        visit();
    };

    return (
        <>
            <Head title={t('Updates')} />
            <section className="grid gap-4">
                <form
                    onSubmit={searchUpdates}
                    className="grid gap-3 sm:grid-cols-[minmax(12rem,1fr)_16rem_auto]"
                >
                    <label>
                        <span className="sr-only">{t('Search updates')}</span>
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={t('Search update text')}
                        />
                    </label>
                    <label>
                        <span className="sr-only">
                            {t('Filter by project')}
                        </span>
                        <select
                            value={projectId}
                            onChange={(event) => {
                                setProjectId(event.target.value);
                                visit(event.target.value);
                            }}
                            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                        >
                            <option value="">{t('All projects')}</option>
                            {projects.map((project) => (
                                <option key={project.id} value={project.id}>
                                    {project.name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <Button type="submit" variant="outline">
                        {t('Search')}
                    </Button>
                </form>
                <div className="flex justify-end">
                    <Button asChild>
                        <Link
                            href={
                                createUpdate({
                                    query: projectId
                                        ? { project_id: projectId }
                                        : {},
                                }).url
                            }
                        >
                            <Plus aria-hidden />
                            {t('Create update')}
                        </Link>
                    </Button>
                </div>

                {updates.data.length === 0 ? (
                    <div className="rounded-xl border border-line bg-card p-8 text-center">
                        <h2 className="font-medium text-navy-900">
                            {t('No updates found')}
                        </h2>
                        <p className="mt-1 text-sm text-ink-500">
                            {t(
                                'Create the first update with the button above.',
                            )}
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto rounded-xl border border-line bg-card">
                            <table className="stack-table w-full min-w-[880px] text-left text-sm">
                                <thead className="border-b border-line bg-ivory-50 text-xs font-semibold tracking-wide text-ink-500 uppercase">
                                    <tr>
                                        <th className="px-4 py-3">
                                            {t('Project')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Update')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Update type')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Publish date')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Actions')}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line">
                                    {updates.data.map((update) => (
                                        <tr
                                            key={update.id}
                                            className="align-top"
                                        >
                                            <td
                                                data-label={t('Project')}
                                                className="px-4 py-4 font-medium text-navy-900"
                                            >
                                                {update.projectName}
                                            </td>
                                            {/* Phones: the title heads the card. */}
                                            <td className="px-4 py-4 max-md:order-first">
                                                <p className="font-medium">
                                                    {update.titleMk}
                                                </p>
                                                {update.titleEn && (
                                                    <p className="text-ink-500">
                                                        {update.titleEn}
                                                    </p>
                                                )}
                                            </td>
                                            <td
                                                data-label={t('Update type')}
                                                className="px-4 py-4"
                                            >
                                                {t(update.kind)}
                                            </td>
                                            <td
                                                data-label={t('Publish date')}
                                                className="px-4 py-4 whitespace-nowrap"
                                            >
                                                {update.publishedAt
                                                    ? formatDate(
                                                          update.publishedAt,
                                                          'short',
                                                      )
                                                    : t('Unpublished')}
                                            </td>
                                            <td className="px-4 py-4 max-md:pt-1">
                                                <div className="flex gap-2">
                                                    <Button
                                                        asChild
                                                        size="sm"
                                                        variant="outline"
                                                    >
                                                        <Link
                                                            href={
                                                                editUpdate({
                                                                    project:
                                                                        update.projectId,
                                                                    update: update.id,
                                                                }).url
                                                            }
                                                        >
                                                            <SquarePen
                                                                aria-hidden
                                                            />
                                                            {t('Edit')}
                                                        </Link>
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        aria-label={t(
                                                            'Delete update :title',
                                                            {
                                                                title: update.titleMk,
                                                            },
                                                        )}
                                                        onClick={() => {
                                                            if (
                                                                window.confirm(
                                                                    t(
                                                                        'Delete this update?',
                                                                    ),
                                                                )
                                                            ) {
                                                                router.delete(
                                                                    deleteUpdate(
                                                                        {
                                                                            project:
                                                                                update.projectId,
                                                                            update: update.id,
                                                                        },
                                                                    ).url,
                                                                    {
                                                                        preserveScroll: true,
                                                                    },
                                                                );
                                                            }
                                                        }}
                                                    >
                                                        <Trash2 aria-hidden />
                                                        {t('Delete')}
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <AdminPagination paginator={updates} />
                    </>
                )}
            </section>
        </>
    );
}

AdminUpdatesIndex.layout = {
    titleKey: 'Updates',
} satisfies PageLayoutProps;
