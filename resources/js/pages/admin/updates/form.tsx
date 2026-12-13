import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { AdminFormField } from '@/components/admin/form-field';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/lib/i18n';
import {
    index as updatesIndex,
    store as storeUpdate,
    update as updateUpdate,
} from '@/routes/admin/updates';
import type { PageLayoutProps } from '@/types';

type Project = { id: number; name: string };
type Update = {
    id: number;
    title_mk: string;
    title_en: string | null;
    body_mk: string | null;
    body_en: string | null;
    kind: string;
    published_at: string | null;
};
type Kind = { value: string; label: string };
type Data = {
    project_id: string;
    title_mk: string;
    title_en: string;
    body_mk: string;
    body_en: string;
    kind: string;
    published_at: string;
};

/**
 * Create or edit a project update (news). A new update starts with a choice
 * of project, filled in when the list was filtered to one; an existing
 * update stays on its project.
 */
export default function AdminProjectUpdateForm({
    project,
    projects,
    update,
    kinds,
}: {
    /** The update's project, or the one the list was filtered to (create). */
    project: Project | null;
    /** Every project, to choose from when creating. */
    projects: Project[];
    update: Update | null;
    kinds: Kind[];
}) {
    const { t } = useTranslation();
    const form = useForm<Data>({
        project_id: project ? String(project.id) : '',
        title_mk: update?.title_mk ?? '',
        title_en: update?.title_en ?? '',
        body_mk: update?.body_mk ?? '',
        body_en: update?.body_en ?? '',
        kind: update?.kind ?? 'progress',
        published_at: update?.published_at ?? '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (update && project) {
            form.put(
                updateUpdate({ project: project.id, update: update.id }).url,
            );
        } else if (form.data.project_id !== '') {
            form.post(storeUpdate(Number(form.data.project_id)).url);
        }
    };

    const backProjectId = update ? project?.id : form.data.project_id;

    return (
        <>
            <Head title={t(update ? 'Edit update' : 'Create update')} />
            <section className="mx-auto grid w-full max-w-4xl gap-5">
                <div>
                    {update && project && (
                        <p className="text-sm text-ink-500">{project.name}</p>
                    )}
                    <h1 className="mt-1 text-2xl font-semibold text-navy-900">
                        {t(update ? 'Edit update' : 'Create update')}
                    </h1>
                </div>
                <form
                    onSubmit={submit}
                    className="grid gap-5 rounded-xl border border-line bg-card p-5 sm:p-7"
                >
                    {!update && (
                        <AdminFormField
                            id="project_id"
                            label={t('Project')}
                            error={form.errors.project_id}
                        >
                            <select
                                id="project_id"
                                value={form.data.project_id}
                                onChange={(event) =>
                                    form.setData(
                                        'project_id',
                                        event.target.value,
                                    )
                                }
                                required
                                className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm sm:h-9"
                            >
                                <option value="" disabled>
                                    {t('Choose a project')}
                                </option>
                                {projects.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {item.name}
                                    </option>
                                ))}
                            </select>
                        </AdminFormField>
                    )}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <AdminFormField
                            id="title_mk"
                            label={t('Title (Macedonian)')}
                            error={form.errors.title_mk}
                        >
                            <input
                                id="title_mk"
                                value={form.data.title_mk}
                                onChange={(event) =>
                                    form.setData('title_mk', event.target.value)
                                }
                                required
                                maxLength={255}
                                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                            />
                        </AdminFormField>
                        <AdminFormField
                            id="title_en"
                            label={t('Title (English)')}
                            error={form.errors.title_en}
                        >
                            <input
                                id="title_en"
                                value={form.data.title_en}
                                onChange={(event) =>
                                    form.setData('title_en', event.target.value)
                                }
                                maxLength={255}
                                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                            />
                        </AdminFormField>
                        <AdminFormField
                            id="kind"
                            label={t('Update type')}
                            error={form.errors.kind}
                        >
                            <select
                                id="kind"
                                value={form.data.kind}
                                onChange={(event) =>
                                    form.setData('kind', event.target.value)
                                }
                                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                            >
                                {kinds.map((kind) => (
                                    <option key={kind.value} value={kind.value}>
                                        {t(kind.label)}
                                    </option>
                                ))}
                            </select>
                        </AdminFormField>
                        <AdminFormField
                            id="published_at"
                            label={t('Publish date and time')}
                            error={form.errors.published_at}
                        >
                            <input
                                id="published_at"
                                type="datetime-local"
                                value={form.data.published_at}
                                onChange={(event) =>
                                    form.setData(
                                        'published_at',
                                        event.target.value,
                                    )
                                }
                                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                            />
                        </AdminFormField>
                    </div>
                    <AdminFormField
                        id="body_mk"
                        label={t('Text (Macedonian)')}
                        error={form.errors.body_mk}
                    >
                        <textarea
                            id="body_mk"
                            rows={5}
                            value={form.data.body_mk}
                            onChange={(event) =>
                                form.setData('body_mk', event.target.value)
                            }
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        />
                    </AdminFormField>
                    <AdminFormField
                        id="body_en"
                        label={t('Text (English)')}
                        error={form.errors.body_en}
                    >
                        <textarea
                            id="body_en"
                            rows={5}
                            value={form.data.body_en}
                            onChange={(event) =>
                                form.setData('body_en', event.target.value)
                            }
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        />
                    </AdminFormField>
                    <p className="text-xs text-ink-500">
                        {t(
                            'Leave the publish date empty to keep the update unpublished.',
                        )}
                    </p>
                    <div className="flex justify-end gap-2">
                        <Button asChild type="button" variant="outline">
                            <Link
                                href={
                                    updatesIndex({
                                        query: backProjectId
                                            ? { project_id: backProjectId }
                                            : {},
                                    }).url
                                }
                            >
                                {t('Cancel')}
                            </Link>
                        </Button>
                        <Button
                            type="submit"
                            disabled={
                                form.processing ||
                                (!update && form.data.project_id === '')
                            }
                        >
                            {t('Save update')}
                        </Button>
                    </div>
                </form>
            </section>
        </>
    );
}

AdminProjectUpdateForm.layout = {
    titleKey: 'Updates',
} satisfies PageLayoutProps;
