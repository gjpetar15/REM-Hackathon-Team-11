import { Link } from '@inertiajs/react';
import { useTranslation } from '@/lib/i18n';

export type AdminPaginator<T> = {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
};

export function AdminPagination<T>({
    paginator,
}: {
    paginator: AdminPaginator<T>;
}) {
    const { t } = useTranslation();

    if (paginator.links.length <= 3) {
        return null;
    }

    return (
        <nav aria-label={t('Pagination')} className="flex justify-end">
            <ul className="flex items-center gap-1">
                {paginator.links.map((link, index) => {
                    const label = link.label.includes('Previous')
                        ? t('Previous')
                        : link.label.includes('Next')
                          ? t('Next')
                          : link.label;

                    return (
                        <li key={`${link.label}-${index}`}>
                            {link.url ? (
                                <Link
                                    href={link.url}
                                    aria-current={
                                        link.active ? 'page' : undefined
                                    }
                                    className={`inline-flex min-h-9 min-w-9 items-center justify-center rounded-md px-2 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                                        link.active
                                            ? 'bg-navy-900 text-white'
                                            : 'text-ink-700 hover:bg-ivory-100'
                                    }`}
                                >
                                    {label}
                                </Link>
                            ) : (
                                <span className="text-ink-300 inline-flex min-h-9 min-w-9 items-center justify-center px-2 text-sm">
                                    {label}
                                </span>
                            )}
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
