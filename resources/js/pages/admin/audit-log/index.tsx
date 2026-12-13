import { Head } from '@inertiajs/react';
import { ArrowRight, History, PencilLine, Plus, Trash2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import {
    AdminPagination,
    type AdminPaginator,
} from '@/components/admin/pagination';
import { EmptyState } from '@/components/shared/empty-state';
import { useFormat } from '@/hooks/use-format';
import { formatDateTime, useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { PageLayoutProps } from '@/types';

/** App\Support\AuditTrail: a value typed for formatting here. */
type AuditValue =
    | { kind: 'text'; value: string }
    | { kind: 'money' | 'percent'; value: number }
    | { kind: 'bool'; value: boolean }
    | { kind: 'date' | 'datetime'; value: string };

type AuditChange = {
    field: string;
    from: AuditValue | null;
    to: AuditValue | null;
};

type AuditEntry = {
    id: number;
    actor: string;
    action: string;
    actionKind: 'created' | 'updated' | 'deleted';
    subject: string;
    subjectName: string | null;
    createdAt: string | null;
    changes: AuditChange[];
};

/** Changes shown before "Show all". */
const VISIBLE_CHANGES = 4;

const actionStyles: Record<
    AuditEntry['actionKind'],
    { icon: LucideIcon; className: string }
> = {
    created: { icon: Plus, className: 'bg-emerald-100 text-emerald-700' },
    updated: { icon: PencilLine, className: 'bg-navy-100 text-navy-800' },
    deleted: { icon: Trash2, className: 'bg-danger-100 text-danger-600' },
};

function useFormatValue() {
    const { t, locale } = useTranslation();
    const { formatEUR, formatPercent, formatDate } = useFormat();

    return (value: AuditValue): string => {
        switch (value.kind) {
            case 'money':
                return formatEUR(value.value, {
                    decimals: Number.isInteger(value.value) ? 0 : 2,
                });
            case 'percent':
                return formatPercent(value.value, { signed: false });
            case 'bool':
                return value.value ? t('Yes') : t('No');
            case 'date':
                return formatDate(value.value, 'short');
            case 'datetime':
                return formatDateTime(value.value, locale);
            case 'text':
                return value.value;
        }
    };
}

/** One changed field: "old → new"; only the new value for a new record. */
function ChangeRow({ change }: { change: AuditChange }) {
    const { t } = useTranslation();
    const format = useFormatValue();

    return (
        <div className="grid gap-0.5 py-2 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-4">
            <dt className="text-xs font-medium text-ink-500 sm:pt-0.5">
                {change.field}
            </dt>
            <dd className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm break-words text-ink-900">
                {change.from !== null && (
                    <span
                        className={cn(
                            'min-w-0 text-ink-500',
                            change.to === null && 'line-through',
                        )}
                    >
                        {format(change.from)}
                    </span>
                )}
                {change.from !== null && change.to !== null && (
                    <>
                        <ArrowRight
                            aria-hidden
                            className="size-3.5 shrink-0 self-center text-ink-400"
                        />
                        <span className="sr-only">{t('changed to')}</span>
                    </>
                )}
                {change.to !== null ? (
                    <span className="min-w-0 font-medium">
                        {format(change.to)}
                    </span>
                ) : (
                    change.from === null && <span>—</span>
                )}
            </dd>
        </div>
    );
}

function EntryRow({ entry }: { entry: AuditEntry }) {
    const { t, locale } = useTranslation();
    const [expanded, setExpanded] = useState(false);
    const style = actionStyles[entry.actionKind];
    const Icon = style.icon;
    const hidden = entry.changes.length - VISIBLE_CHANGES;
    const shown =
        expanded || hidden <= 0
            ? entry.changes
            : entry.changes.slice(0, VISIBLE_CHANGES);

    return (
        <li className="flex gap-3 px-4 py-4 sm:px-5">
            <span
                className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-full',
                    style.className,
                )}
            >
                <Icon aria-hidden className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
                <p className="text-sm text-ink-900">
                    <span className="font-semibold">{entry.action}</span>
                    {' · '}
                    <span className="text-ink-700">{entry.subject}</span>
                    {entry.subjectName && (
                        <>
                            {' '}
                            <span className="font-medium break-words text-navy-900">
                                {entry.subjectName}
                            </span>
                        </>
                    )}
                </p>
                <p className="mt-0.5 text-xs text-ink-500">
                    {entry.actor}
                    {entry.createdAt &&
                        ` · ${formatDateTime(entry.createdAt, locale)}`}
                </p>

                {shown.length > 0 && (
                    <dl className="mt-2 divide-y divide-line rounded-xl bg-ivory-50 px-3">
                        {shown.map((change) => (
                            <ChangeRow key={change.field} change={change} />
                        ))}
                    </dl>
                )}
                {hidden > 0 && (
                    <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={() => setExpanded((open) => !open)}
                        className="mt-1.5 min-h-8 rounded-md text-xs font-medium text-champagne-700 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                        {expanded
                            ? t('Show fewer changes')
                            : t('Show :count more changes', { count: hidden })}
                    </button>
                )}
            </div>
        </li>
    );
}

/**
 * Activity log: every change to investors, payments, allocations, projects,
 * categories and news, in plain words (App\Support\AuditTrail).
 */
export default function AdminAuditLogIndex({
    entries,
}: {
    entries: AdminPaginator<AuditEntry>;
}) {
    const { t } = useTranslation();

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
                    <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
                        {entries.data.map((entry) => (
                            <EntryRow key={entry.id} entry={entry} />
                        ))}
                    </ul>
                    <AdminPagination paginator={entries} />
                </div>
            )}
        </>
    );
}

AdminAuditLogIndex.layout = {
    titleKey: 'Audit log',
} satisfies PageLayoutProps;
