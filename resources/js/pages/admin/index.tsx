import { Head, Link, usePage } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { adminNavItems } from '@/components/shell/navigation';
import { useTranslation } from '@/hooks/use-translation';
import type { PageLayoutProps } from '@/types';

// Entry point of the admin area, protected by the "admin" middleware (task 03).
// Links to every section of the admin sidebar (task 06); task 14 (access
// requests, users, plans) and task 15 (content) fill the sections in.
export default function AdminIndex() {
    const { adminNav } = usePage().props;
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('shell.admin.title')} />

            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {adminNavItems.map((item) => {
                    const pending =
                        item.key === 'accessRequests'
                            ? (adminNav?.pendingAccessRequests ?? 0)
                            : 0;

                    return (
                        <li key={item.key}>
                            <Link
                                href={item.href}
                                className="flex min-h-16 items-center gap-3 rounded-lg border border-line bg-card px-4 py-3 transition-colors hover:border-champagne-500 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                                <span className="flex size-10 items-center justify-center rounded-md bg-ivory-100 text-champagne-700">
                                    <item.icon aria-hidden className="size-5" />
                                </span>
                                <span className="grid gap-0.5">
                                    <span className="font-medium text-navy-900">
                                        {t(item.labelKey)}
                                    </span>
                                    {pending > 0 && (
                                        <span className="text-xs font-medium text-champagne-700">
                                            {t('shell.admin.pendingCount', {
                                                count: pending,
                                            })}
                                        </span>
                                    )}
                                </span>
                                <ChevronRight
                                    aria-hidden
                                    className="ml-auto size-4 text-ink-400"
                                />
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </>
    );
}

AdminIndex.layout = {
    titleKey: 'shell.admin.overview',
} satisfies PageLayoutProps;
