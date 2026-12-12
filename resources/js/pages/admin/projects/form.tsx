import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { AdminFormField } from '@/components/admin/form-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/lib/i18n';
import {
    index as projectsIndex,
    store as storeProject,
    update as updateProject,
    complete as completeProject,
} from '@/routes/admin/projects';
import type { PageLayoutProps } from '@/types';

type Project = {
    id: number;
    slug: string;
    name: string;
    category_id: string;
    location: string | null;
    summary_mk: string | null;
    summary_en: string | null;
    description_mk: string | null;
    description_en: string | null;
    status: 'active' | 'completed';
    invested_amount_eur: string;
    target_value_eur: string | null;
    target_return_pct: string | null;
    realized_return_pct: string | null;
    progress_pct: number;
    stage: string;
    figure_type: string;
    started_on: string | null;
    completed_on: string | null;
    is_published: boolean;
    coverImageUrl: string | null;
    gallery: { path: string; url: string }[];
    gallery_paths: string[];
};

type Data = {
    slug: string;
    name: string;
    category_id: string;
    location: string;
    summary_mk: string;
    summary_en: string;
    description_mk: string;
    description_en: string;
    status: 'active' | 'completed';
    invested_amount_eur: string;
    target_value_eur: string;
    target_return_pct: string;
    realized_return_pct: string;
    progress_pct: number;
    stage: string;
    figure_type: string;
    started_on: string;
    completed_on: string;
    is_published: boolean;
    cover_image: File | null;
    gallery_images: File[];
    gallery_paths: string[];
    gallery_paths_present: boolean;
    _method?: 'put';
};

type Option = { value: string; label: string };

export default function AdminProjectForm({
    project,
    categories,
    figureTypes,
    stages,
}: {
    project: Project | null;
    categories: { id: number; name: string }[];
    figureTypes: Option[];
    stages: Option[];
}) {
    const { t } = useTranslation();
    const form = useForm<Data>({
        slug: project?.slug ?? '',
        name: project?.name ?? '',
        category_id: project?.category_id ?? '',
        location: project?.location ?? '',
        summary_mk: project?.summary_mk ?? '',
        summary_en: project?.summary_en ?? '',
        description_mk: project?.description_mk ?? '',
        description_en: project?.description_en ?? '',
        status: project?.status ?? 'active',
        invested_amount_eur: project?.invested_amount_eur ?? '0',
        target_value_eur: project?.target_value_eur ?? '',
        target_return_pct: project?.target_return_pct ?? '',
        realized_return_pct: project?.realized_return_pct ?? '',
        progress_pct: project?.progress_pct ?? 0,
        stage: project?.stage ?? '',
        figure_type: project?.figure_type ?? 'simulated',
        started_on: project?.started_on ?? '',
        completed_on: project?.completed_on ?? '',
        is_published: project?.is_published ?? false,
        cover_image: null,
        gallery_images: [],
        gallery_paths: project?.gallery_paths ?? [],
        gallery_paths_present: true,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (project) {
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post(updateProject(project.id).url, {
                forceFormData: true,
                preserveState: false,
            });
        } else {
            form.post(storeProject().url, { forceFormData: true });
        }
    };

    const markCompleted = () => {
        if (!project) return;
        router.patch(
            completeProject(project.id).url,
            {
                realized_return_pct: form.data.realized_return_pct,
                completed_on: form.data.completed_on,
            },
            {
                preserveScroll: true,
                preserveState: false,
                onError: (errors) => {
                    if (errors.realized_return_pct)
                        form.setError(
                            'realized_return_pct',
                            errors.realized_return_pct,
                        );
                    if (errors.completed_on)
                        form.setError('completed_on', errors.completed_on);
                },
            },
        );
    };

    return (
        <>
            <Head title={t(project ? 'Edit project' : 'Create project')} />
            <section className="mx-auto grid w-full max-w-5xl gap-5">
                <div>
                    <p className="text-sm text-ink-500">{t('Projects')}</p>
                    <h1 className="mt-1 text-2xl font-semibold text-navy-900">
                        {t(project ? 'Edit project' : 'Create project')}
                    </h1>
                </div>
                <form
                    onSubmit={submit}
                    encType="multipart/form-data"
                    className="grid gap-5 rounded-xl border border-line bg-card p-5 sm:p-7"
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <AdminFormField
                            id="name"
                            label={t('Project name')}
                            error={form.errors.name}
                        >
                            <Input
                                id="name"
                                value={form.data.name}
                                onChange={(event) =>
                                    form.setData('name', event.target.value)
                                }
                                required
                                maxLength={255}
                            />
                        </AdminFormField>
                        <AdminFormField
                            id="slug"
                            label={t('Slug')}
                            error={form.errors.slug}
                        >
                            <Input
                                id="slug"
                                value={form.data.slug}
                                onChange={(event) =>
                                    form.setData('slug', event.target.value)
                                }
                                required
                                maxLength={255}
                            />
                        </AdminFormField>
                        <AdminFormField
                            id="category_id"
                            label={t('Category')}
                            error={form.errors.category_id}
                        >
                            <select
                                id="category_id"
                                value={form.data.category_id}
                                onChange={(event) =>
                                    form.setData(
                                        'category_id',
                                        event.target.value,
                                    )
                                }
                                required
                                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="">
                                    {t('Select a category')}
                                </option>
                                {categories.map((category) => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </AdminFormField>
                        <AdminFormField
                            id="location"
                            label={t('Location')}
                            error={form.errors.location}
                        >
                            <Input
                                id="location"
                                value={form.data.location}
                                onChange={(event) =>
                                    form.setData('location', event.target.value)
                                }
                                maxLength={255}
                            />
                        </AdminFormField>
                        <AdminFormField
                            id="summary_mk"
                            label={t('Summary (Macedonian)')}
                            error={form.errors.summary_mk}
                        >
                            <textarea
                                id="summary_mk"
                                rows={3}
                                value={form.data.summary_mk}
                                onChange={(event) =>
                                    form.setData(
                                        'summary_mk',
                                        event.target.value,
                                    )
                                }
                                required
                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            />
                        </AdminFormField>
                        <AdminFormField
                            id="summary_en"
                            label={t('Summary (English)')}
                            error={form.errors.summary_en}
                        >
                            <textarea
                                id="summary_en"
                                rows={3}
                                value={form.data.summary_en}
                                onChange={(event) =>
                                    form.setData(
                                        'summary_en',
                                        event.target.value,
                                    )
                                }
                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            />
                        </AdminFormField>
                        <AdminFormField
                            id="description_mk"
                            label={t('Description (Macedonian)')}
                            error={form.errors.description_mk}
                        >
                            <textarea
                                id="description_mk"
                                rows={5}
                                value={form.data.description_mk}
                                onChange={(event) =>
                                    form.setData(
                                        'description_mk',
                                        event.target.value,
                                    )
                                }
                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            />
                        </AdminFormField>
                        <AdminFormField
                            id="description_en"
                            label={t('Description (English)')}
                            error={form.errors.description_en}
                        >
                            <textarea
                                id="description_en"
                                rows={5}
                                value={form.data.description_en}
                                onChange={(event) =>
                                    form.setData(
                                        'description_en',
                                        event.target.value,
                                    )
                                }
                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            />
                        </AdminFormField>
                        <AdminFormField
                            id="status"
                            label={t('Status')}
                            error={form.errors.status}
                        >
                            <select
                                id="status"
                                value={form.data.status}
                                onChange={(event) =>
                                    form.setData(
                                        'status',
                                        event.target.value as Data['status'],
                                    )
                                }
                                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="active">{t('Active')}</option>
                                <option value="completed">
                                    {t('Completed')}
                                </option>
                            </select>
                        </AdminFormField>
                        <AdminFormField
                            id="figure_type"
                            label={t('Figure type')}
                            error={form.errors.figure_type}
                        >
                            <select
                                id="figure_type"
                                value={form.data.figure_type}
                                onChange={(event) =>
                                    form.setData(
                                        'figure_type',
                                        event.target.value,
                                    )
                                }
                                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                            >
                                {figureTypes.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {t(option.label)}
                                    </option>
                                ))}
                            </select>
                        </AdminFormField>
                        <AdminFormField
                            id="invested_amount_eur"
                            label={t('Invested amount (€)')}
                            error={form.errors.invested_amount_eur}
                        >
                            <Input
                                id="invested_amount_eur"
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.data.invested_amount_eur}
                                onChange={(event) =>
                                    form.setData(
                                        'invested_amount_eur',
                                        event.target.value,
                                    )
                                }
                                required
                            />
                        </AdminFormField>
                        <AdminFormField
                            id="target_value_eur"
                            label={t('Target value (€)')}
                            error={form.errors.target_value_eur}
                        >
                            <Input
                                id="target_value_eur"
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.data.target_value_eur}
                                onChange={(event) =>
                                    form.setData(
                                        'target_value_eur',
                                        event.target.value,
                                    )
                                }
                            />
                        </AdminFormField>
                        <AdminFormField
                            id="target_return_pct"
                            label={t('Target return (%)')}
                            error={form.errors.target_return_pct}
                        >
                            <Input
                                id="target_return_pct"
                                type="number"
                                step="0.01"
                                value={form.data.target_return_pct}
                                onChange={(event) =>
                                    form.setData(
                                        'target_return_pct',
                                        event.target.value,
                                    )
                                }
                            />
                        </AdminFormField>
                        <AdminFormField
                            id="realized_return_pct"
                            label={t('Realized return (%)')}
                            error={form.errors.realized_return_pct}
                        >
                            <Input
                                id="realized_return_pct"
                                type="number"
                                step="0.01"
                                value={form.data.realized_return_pct}
                                onChange={(event) =>
                                    form.setData(
                                        'realized_return_pct',
                                        event.target.value,
                                    )
                                }
                            />
                        </AdminFormField>
                        <AdminFormField
                            id="progress_pct"
                            label={t('Progress (%)')}
                            error={form.errors.progress_pct}
                        >
                            <Input
                                id="progress_pct"
                                type="number"
                                min="0"
                                max="100"
                                step="1"
                                value={form.data.progress_pct}
                                onChange={(event) =>
                                    form.setData(
                                        'progress_pct',
                                        Number(event.target.value),
                                    )
                                }
                                required
                            />
                        </AdminFormField>
                        <AdminFormField
                            id="stage"
                            label={t('Lifecycle stage')}
                            error={form.errors.stage}
                        >
                            <select
                                id="stage"
                                value={form.data.stage}
                                onChange={(event) =>
                                    form.setData('stage', event.target.value)
                                }
                                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="">{t('No stage')}</option>
                                {stages.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {t(option.label)}
                                    </option>
                                ))}
                            </select>
                        </AdminFormField>
                        <AdminFormField
                            id="started_on"
                            label={t('Start date')}
                            error={form.errors.started_on}
                        >
                            <Input
                                id="started_on"
                                type="date"
                                value={form.data.started_on}
                                onChange={(event) =>
                                    form.setData(
                                        'started_on',
                                        event.target.value,
                                    )
                                }
                            />
                        </AdminFormField>
                        <AdminFormField
                            id="completed_on"
                            label={t('Completion date')}
                            error={form.errors.completed_on}
                        >
                            <Input
                                id="completed_on"
                                type="date"
                                value={form.data.completed_on}
                                onChange={(event) =>
                                    form.setData(
                                        'completed_on',
                                        event.target.value,
                                    )
                                }
                            />
                        </AdminFormField>
                    </div>
                    <AdminFormField
                        id="cover_image"
                        label={t('Cover image')}
                        error={form.errors.cover_image}
                    >
                        {project?.coverImageUrl && (
                            <img
                                src={project.coverImageUrl}
                                alt={t('Current cover image')}
                                className="mb-2 h-40 rounded-lg object-cover"
                            />
                        )}
                        <Input
                            id="cover_image"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(event) =>
                                form.setData(
                                    'cover_image',
                                    event.target.files?.[0] ?? null,
                                )
                            }
                        />
                        <p className="text-xs text-ink-500">
                            {t('JPG, PNG or WebP; maximum 5 MB.')}
                        </p>
                    </AdminFormField>
                    <AdminFormField
                        id="gallery_images"
                        label={t('Gallery images')}
                        error={form.errors.gallery_images}
                    >
                        {project?.gallery.map((image) => (
                            <label
                                key={image.path}
                                className="mb-2 flex items-center gap-3 text-sm"
                            >
                                <input
                                    type="checkbox"
                                    checked={form.data.gallery_paths.includes(
                                        image.path,
                                    )}
                                    onChange={(event) =>
                                        form.setData(
                                            'gallery_paths',
                                            event.target.checked
                                                ? [
                                                      ...form.data
                                                          .gallery_paths,
                                                      image.path,
                                                  ]
                                                : form.data.gallery_paths.filter(
                                                      (path) =>
                                                          path !== image.path,
                                                  ),
                                        )
                                    }
                                />
                                <img
                                    src={image.url}
                                    alt=""
                                    className="size-12 rounded object-cover"
                                />
                                {t('Keep existing image')}
                            </label>
                        ))}
                        <Input
                            id="gallery_images"
                            type="file"
                            multiple
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(event) =>
                                form.setData(
                                    'gallery_images',
                                    Array.from(event.target.files ?? []),
                                )
                            }
                        />
                        <p className="text-xs text-ink-500">
                            {t(
                                'Up to 10 additional images; each maximum 5 MB.',
                            )}
                        </p>
                        {form.errors['gallery_images.0'] && (
                            <p className="text-sm text-danger-600">
                                {form.errors['gallery_images.0']}
                            </p>
                        )}
                    </AdminFormField>
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={form.data.is_published}
                            onChange={(event) =>
                                form.setData(
                                    'is_published',
                                    event.target.checked,
                                )
                            }
                        />
                        {t('Published and visible to investors')}
                    </label>
                    {form.errors.is_published && (
                        <p className="text-sm text-danger-600">
                            {form.errors.is_published}
                        </p>
                    )}
                    <div className="flex flex-wrap justify-between gap-2">
                        <div>
                            {project && project.status !== 'completed' && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={markCompleted}
                                >
                                    {t('Mark completed')}
                                </Button>
                            )}
                        </div>
                        <div className="flex flex-wrap justify-end gap-2">
                            <Button asChild type="button" variant="outline">
                                <Link href={projectsIndex().url}>
                                    {t('Cancel')}
                                </Link>
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {t('Save project')}
                            </Button>
                        </div>
                    </div>
                </form>
            </section>
        </>
    );
}

AdminProjectForm.layout = {
    titleKey: 'Projects',
} satisfies PageLayoutProps;
