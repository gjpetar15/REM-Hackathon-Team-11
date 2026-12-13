import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { AdminFormField } from '@/components/admin/form-field';
import { IconPicker } from '@/components/admin/icon-picker';
import type { IconOption } from '@/components/admin/icon-picker';
import { categoryIconName } from '@/components/shared/category-icon';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/lib/i18n';
import {
    index as categoriesIndex,
    store as storeCategory,
    update as updateCategory,
} from '@/routes/admin/categories';
import type { PageLayoutProps } from '@/types';

type Category = {
    id: number;
    slug: string;
    name_mk: string;
    name_en: string;
    description_mk: string | null;
    description_en: string | null;
    icon: string | null;
    historical_return_pct: string | null;
    return_period_label: string | null;
    return_figure_type: string;
    sort_order: number;
    is_active: boolean;
};

type FigureType = { value: string; label: string };
type Data = Omit<Category, 'id'>;

export default function AdminCategoryForm({
    category,
    figureTypes,
    icons,
}: {
    category: Category | null;
    figureTypes: FigureType[];
    icons: IconOption[];
}) {
    const { t } = useTranslation();
    const form = useForm<Data>({
        slug: category?.slug ?? '',
        name_mk: category?.name_mk ?? '',
        name_en: category?.name_en ?? '',
        description_mk: category?.description_mk ?? '',
        description_en: category?.description_en ?? '',
        // The icon the category shows today (seeded ones follow their slug).
        icon: categoryIconName(category?.icon, category?.slug),
        historical_return_pct: category?.historical_return_pct ?? '',
        return_period_label: category?.return_period_label ?? '',
        return_figure_type: category?.return_figure_type ?? 'simulated',
        sort_order: category?.sort_order ?? 0,
        is_active: category?.is_active ?? true,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (category) {
            form.put(updateCategory(category.id).url);
        } else {
            form.post(storeCategory().url);
        }
    };

    return (
        <>
            <Head title={t(category ? 'Edit category' : 'Create category')} />
            <section className="mx-auto grid w-full max-w-4xl gap-5">
                <div>
                    <p className="text-sm text-ink-500">{t('Categories')}</p>
                    <h1 className="mt-1 text-2xl font-semibold text-navy-900">
                        {t(category ? 'Edit category' : 'Create category')}
                    </h1>
                </div>
                <form
                    onSubmit={submit}
                    className="grid gap-5 rounded-xl border border-line bg-card p-5 sm:p-7"
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <AdminFormField
                            id="name_mk"
                            label={t('Name (Macedonian)')}
                            error={form.errors.name_mk}
                        >
                            <Input
                                id="name_mk"
                                value={form.data.name_mk}
                                onChange={(event) =>
                                    form.setData('name_mk', event.target.value)
                                }
                                required
                                maxLength={255}
                            />
                        </AdminFormField>
                        <AdminFormField
                            id="name_en"
                            label={t('Name (English)')}
                            error={form.errors.name_en}
                        >
                            <Input
                                id="name_en"
                                value={form.data.name_en}
                                onChange={(event) =>
                                    form.setData('name_en', event.target.value)
                                }
                                required
                                maxLength={255}
                            />
                        </AdminFormField>
                        <IconPicker
                            name="icon"
                            options={icons}
                            value={form.data.icon ?? ''}
                            onChange={(icon) => form.setData('icon', icon)}
                            error={form.errors.icon}
                            className="sm:col-span-2"
                        />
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
                            id="sort_order"
                            label={t('Sort order')}
                            error={form.errors.sort_order}
                        >
                            <Input
                                id="sort_order"
                                type="number"
                                min="0"
                                max="65535"
                                step="1"
                                value={form.data.sort_order}
                                onChange={(event) =>
                                    form.setData(
                                        'sort_order',
                                        Number(event.target.value),
                                    )
                                }
                                required
                            />
                        </AdminFormField>
                        <AdminFormField
                            id="historical_return_pct"
                            label={t('Historical return (%)')}
                            error={form.errors.historical_return_pct}
                        >
                            <Input
                                id="historical_return_pct"
                                type="number"
                                step="0.01"
                                value={form.data.historical_return_pct ?? ''}
                                onChange={(event) =>
                                    form.setData(
                                        'historical_return_pct',
                                        event.target.value,
                                    )
                                }
                            />
                        </AdminFormField>
                        <AdminFormField
                            id="return_period_label"
                            label={t('Return period')}
                            error={form.errors.return_period_label}
                        >
                            <Input
                                id="return_period_label"
                                value={form.data.return_period_label ?? ''}
                                onChange={(event) =>
                                    form.setData(
                                        'return_period_label',
                                        event.target.value,
                                    )
                                }
                                maxLength={50}
                            />
                        </AdminFormField>
                        <AdminFormField
                            id="return_figure_type"
                            label={t('Figure type')}
                            error={form.errors.return_figure_type}
                        >
                            <select
                                id="return_figure_type"
                                value={form.data.return_figure_type}
                                onChange={(event) =>
                                    form.setData(
                                        'return_figure_type',
                                        event.target.value,
                                    )
                                }
                                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                            >
                                {figureTypes.map((type) => (
                                    <option key={type.value} value={type.value}>
                                        {t(type.label)}
                                    </option>
                                ))}
                            </select>
                        </AdminFormField>
                    </div>
                    <AdminFormField
                        id="description_mk"
                        label={t('Description (Macedonian)')}
                        error={form.errors.description_mk}
                    >
                        <textarea
                            id="description_mk"
                            rows={3}
                            value={form.data.description_mk ?? ''}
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
                            rows={3}
                            value={form.data.description_en ?? ''}
                            onChange={(event) =>
                                form.setData(
                                    'description_en',
                                    event.target.value,
                                )
                            }
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        />
                    </AdminFormField>
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={form.data.is_active}
                            onChange={(event) =>
                                form.setData('is_active', event.target.checked)
                            }
                        />
                        {t('Active category')}
                    </label>
                    {form.errors.is_active && (
                        <p className="text-sm text-danger-600">
                            {form.errors.is_active}
                        </p>
                    )}
                    <div className="flex flex-wrap justify-end gap-2">
                        <Button asChild type="button" variant="outline">
                            <Link href={categoriesIndex().url}>
                                {t('Cancel')}
                            </Link>
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {t('Save category')}
                        </Button>
                    </div>
                </form>
            </section>
        </>
    );
}

AdminCategoryForm.layout = {
    titleKey: 'Categories',
} satisfies PageLayoutProps;
