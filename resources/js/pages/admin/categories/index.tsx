import { Head, Link } from '@inertiajs/react';
import { Plus, SquarePen } from 'lucide-react';
import {
    AdminPagination,
    type AdminPaginator,
} from '@/components/admin/pagination';
import { CategoryIcon } from '@/components/shared/category-icon';
import { figureTypeLabels } from '@/components/shared/figure-label';
import type { FigureType } from '@/components/shared/figure-label';
import { Button } from '@/components/ui/button';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { create, edit } from '@/routes/admin/categories';
import type { PageLayoutProps } from '@/types';

type Category = {
    id: number;
    slug: string;
    icon: string | null;
    nameMk: string;
    nameEn: string;
    historicalReturnPct: number | null;
    returnPeriodLabel: string | null;
    returnFigureType: FigureType;
    sortOrder: number;
    isActive: boolean;
    projectsCount: number;
};

export default function AdminCategoriesIndex({
    categories,
}: {
    categories: AdminPaginator<Category>;
}) {
    const { t } = useTranslation();
    const { formatPercent } = useFormat();

    return (
        <>
            <Head title={t('Categories')} />
            <section className="grid gap-4">
                <div className="flex justify-end">
                    <Button asChild>
                        <Link href={create().url}>
                            <Plus aria-hidden />
                            {t('Create category')}
                        </Link>
                    </Button>
                </div>
                {categories.data.length === 0 ? (
                    <div className="rounded-xl border border-line bg-card p-8 text-center">
                        <h2 className="font-medium text-navy-900">
                            {t('No categories yet')}
                        </h2>
                        <p className="mt-1 text-sm text-ink-500">
                            {t(
                                'Create a category to make it available to investors.',
                            )}
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto rounded-xl border border-line bg-card">
                            <table className="stack-table w-full min-w-[820px] text-left text-sm">
                                <thead className="border-b border-line bg-ivory-50 text-xs font-semibold tracking-wide text-ink-500 uppercase">
                                    <tr>
                                        <th className="px-4 py-3">
                                            {t('Category')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Historical return')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Figure type')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Sort order')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Projects')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Status')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Actions')}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line">
                                    {categories.data.map((category) => (
                                        <tr
                                            key={category.id}
                                            className="align-top"
                                        >
                                            <td className="px-4 py-4">
                                                <div className="flex items-start gap-3">
                                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-ivory-100 text-champagne-700">
                                                        <CategoryIcon
                                                            icon={category.icon}
                                                            slug={category.slug}
                                                            className="size-[1.125rem]"
                                                        />
                                                    </span>
                                                    <div className="min-w-0">
                                                        <p className="font-medium text-navy-900">
                                                            {category.nameMk}
                                                        </p>
                                                        <p className="text-ink-500">
                                                            {category.nameEn}
                                                        </p>
                                                        <p className="mt-1 text-xs text-ink-400">
                                                            {category.slug}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td
                                                data-label={t(
                                                    'Historical return',
                                                )}
                                                className="px-4 py-4"
                                            >
                                                <div>
                                                    {category.historicalReturnPct ===
                                                    null
                                                        ? t('Not available')
                                                        : formatPercent(
                                                              category.historicalReturnPct,
                                                          )}
                                                    {category.returnPeriodLabel && (
                                                        <p className="text-xs text-ink-500">
                                                            {
                                                                category.returnPeriodLabel
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                            </td>
                                            <td
                                                data-label={t('Figure type')}
                                                className="px-4 py-4"
                                            >
                                                {t(
                                                    figureTypeLabels[
                                                        category
                                                            .returnFigureType
                                                    ],
                                                )}
                                            </td>
                                            <td
                                                data-label={t('Sort order')}
                                                className="px-4 py-4"
                                            >
                                                {category.sortOrder}
                                            </td>
                                            <td
                                                data-label={t('Projects')}
                                                className="px-4 py-4"
                                            >
                                                {category.projectsCount}
                                            </td>
                                            <td
                                                data-label={t('Status')}
                                                className="px-4 py-4"
                                            >
                                                {category.isActive
                                                    ? t('Active')
                                                    : t('Inactive')}
                                            </td>
                                            <td className="px-4 py-4 max-md:pt-1">
                                                <Button
                                                    asChild
                                                    size="sm"
                                                    variant="outline"
                                                >
                                                    <Link
                                                        href={
                                                            edit(category.id)
                                                                .url
                                                        }
                                                    >
                                                        <SquarePen
                                                            aria-hidden
                                                        />
                                                        {t('Edit')}
                                                    </Link>
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <AdminPagination paginator={categories} />
                    </>
                )}
            </section>
        </>
    );
}

AdminCategoriesIndex.layout = {
    titleKey: 'Categories',
} satisfies PageLayoutProps;
