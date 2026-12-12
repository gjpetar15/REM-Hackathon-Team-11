import { Head } from '@inertiajs/react';
import { History } from 'lucide-react';
import {
    AdminPagination,
    type AdminPaginator,
} from '@/components/admin/pagination';
import { EmptyState } from '@/components/shared/empty-state';
import { formatDateTime, useTranslation } from '@/lib/i18n';
import type { PageLayoutProps } from '@/types';

type AuditEntry = {
    id: number;
    actor: string;
    table: string;
    recordId: number;
    action: 'created' | 'updated' | 'deleted';
    createdAt: string | null;
    oldValues: Record<string, unknown> | null;
    newValues: Record<string, unknown> | null;
};

export default function AdminAuditLogIndex({
    entries,
}: {
    entries: AdminPaginator<AuditEntry>;
}) {
    const { t, locale } = useTranslation();

    return (
        <>
            <Head title={t('Audit log')} />
            {entries.data.length === 0 ? (
                <EmptyState
                    icon={History}
                    title={t('No audit entries yet')}
                    description={t('Admin changes will be recorded here.')}
                />
            ) : (
                <div className="grid gap-3">
                    <div className="overflow-x-auto rounded-xl border border-line bg-card">
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className="border-b border-line bg-ivory-50 text-xs font-semibold tracking-wide text-ink-500 uppercase">
                                <tr>
                                    <th className="px-4 py-3">{t('Actor')}</th>
                                    <th className="px-4 py-3">{t('Table')}</th>
                                    <th className="px-4 py-3">{t('Action')}</th>
                                    <th className="px-4 py-3">{t('Time')}</th>
                                    <th className="px-4 py-3">
                                        {t('Changes')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line">
                                {entries.data.map((entry) => (
                                    <tr key={entry.id} className="align-top">
                                        <td className="px-4 py-4 font-medium text-navy-900">
                                            {entry.actor}
                                        </td>
                                        <td className="px-4 py-4 text-ink-700">
                                            <code>{entry.table}</code>
                                            <span className="text-ink-400">
                                                {' '}
                                                #{entry.recordId}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 capitalize">
                                            {t(entry.action)}
                                        </td>
                                        <td className="text-ink-600 px-4 py-4 whitespace-nowrap">
                                            {entry.createdAt
                                                ? formatDateTime(
                                                      entry.createdAt,
                                                      locale,
                                                  )
                                                : '—'}
                                        </td>
                                        <td className="px-4 py-4">
                                            <details className="max-w-xl">
                                                <summary className="cursor-pointer font-medium text-champagne-700 hover:underline">
                                                    {t('View diff')}
                                                </summary>
                                                <div className="mt-3 grid gap-3 lg:grid-cols-2">
                                                    <div>
                                                        <h3 className="mb-1 text-xs font-semibold text-ink-500">
                                                            {t('Old values')}
                                                        </h3>
                                                        <pre className="max-h-64 overflow-auto rounded-md bg-ivory-50 p-3 text-xs whitespace-pre-wrap">
                                                            {JSON.stringify(
                                                                entry.oldValues ??
                                                                    {},
                                                                null,
                                                                2,
                                                            )}
                                                        </pre>
                                                    </div>
                                                    <div>
                                                        <h3 className="mb-1 text-xs font-semibold text-ink-500">
                                                            {t('New values')}
                                                        </h3>
                                                        <pre className="max-h-64 overflow-auto rounded-md bg-ivory-50 p-3 text-xs whitespace-pre-wrap">
                                                            {JSON.stringify(
                                                                entry.newValues ??
                                                                    {},
                                                                null,
                                                                2,
                                                            )}
                                                        </pre>
                                                    </div>
                                                </div>
                                            </details>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <AdminPagination paginator={entries} />
                </div>
            )}
        </>
    );
}

AdminAuditLogIndex.layout = {
    titleKey: 'Audit log',
} satisfies PageLayoutProps;
