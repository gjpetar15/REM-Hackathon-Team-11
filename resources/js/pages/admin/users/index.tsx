import { Head, router, useForm } from '@inertiajs/react';
import { Search, ShieldCheck, UserRoundX } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { AccountStatusChip } from '@/components/admin/account-status-chip';
import {
    AdminPagination,
    type AdminPaginator,
} from '@/components/admin/pagination';
import { PlanStatusChip } from '@/components/shared/plan-status-chip';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import {
    index as usersIndex,
    role as changeRole,
    status as changeStatus,
} from '@/routes/admin/users';
import type { AccountStatus, Role } from '@/types/auth';
import type { PageLayoutProps } from '@/types';

type AdminUser = {
    id: number;
    name: string;
    email: string;
    role: Role;
    status: AccountStatus;
    statusNote: string | null;
    planStatus: 'draft' | 'submitted' | 'reviewed' | null;
    createdAt: string | null;
    isSelf: boolean;
};

type Props = {
    users: AdminPaginator<AdminUser>;
    filters: { search: string; status: string };
};

function UserActions({ user }: { user: AdminUser }) {
    const { t } = useTranslation();
    const roleForm = useForm<{ role: Role }>({ role: user.role });
    const statusForm = useForm<{ status: AccountStatus; reason: string }>({
        status: user.status,
        reason: '',
    });

    const updateRole = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        roleForm.patch(changeRole(user.id).url(), { preserveScroll: true });
    };

    const updateStatus = (status: AccountStatus) => {
        statusForm.transform((data) => ({ ...data, status, reason: '' }));
        statusForm.patch(changeStatus(user.id).url(), { preserveScroll: true });
    };

    if (user.isSelf) {
        return (
            <span className="text-xs text-ink-400">{t('Current admin')}</span>
        );
    }

    return (
        <div className="grid min-w-36 gap-2">
            {user.status === 'approved' && (
                <form onSubmit={updateRole} className="flex items-center gap-1">
                    <label className="sr-only" htmlFor={`role-${user.id}`}>
                        {t('Role')}
                    </label>
                    <select
                        id={`role-${user.id}`}
                        value={roleForm.data.role}
                        onChange={(event) =>
                            roleForm.setData('role', event.target.value as Role)
                        }
                        className="h-9 min-w-0 flex-1 rounded-md border border-input bg-background px-2 text-sm"
                    >
                        <option value="investor">{t('Investor')}</option>
                        <option value="admin">{t('Admin')}</option>
                    </select>
                    <Button
                        type="submit"
                        size="sm"
                        variant="outline"
                        disabled={
                            roleForm.processing ||
                            roleForm.data.role === user.role
                        }
                    >
                        <ShieldCheck aria-hidden />
                        <span className="sr-only">{t('Save role')}</span>
                    </Button>
                </form>
            )}

            {user.status === 'approved' && (
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => updateStatus('deactivated')}
                    disabled={statusForm.processing}
                >
                    <UserRoundX aria-hidden />
                    {t('Deactivate')}
                </Button>
            )}
            {user.status === 'deactivated' && (
                <Button
                    type="button"
                    size="sm"
                    onClick={() => updateStatus('approved')}
                    disabled={statusForm.processing}
                    className="bg-emerald-700 text-white hover:bg-emerald-800"
                >
                    {t('Reactivate')}
                </Button>
            )}
            {user.status === 'rejected' && (
                <Button
                    type="button"
                    size="sm"
                    onClick={() => updateStatus('approved')}
                    disabled={statusForm.processing}
                    className="bg-emerald-700 text-white hover:bg-emerald-800"
                >
                    {t('Approve')}
                </Button>
            )}

            {(roleForm.errors.role || statusForm.errors.status) && (
                <p className="max-w-48 text-xs text-danger-600">
                    {roleForm.errors.role || statusForm.errors.status}
                </p>
            )}
        </div>
    );
}

export default function AdminUsersIndex({ users, filters }: Props) {
    const { t } = useTranslation();
    const { formatDate } = useFormat();
    const [search, setSearch] = useState(filters.search);
    const [status, setStatus] = useState(filters.status);

    const visit = (nextStatus = status, nextSearch = search) => {
        router.get(
            usersIndex.url(),
            {
                search: nextSearch.trim() || undefined,
                status: nextStatus || undefined,
            },
            { preserveScroll: true, preserveState: true, replace: true },
        );
    };

    const submitSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        visit();
    };

    return (
        <>
            <Head title={t('Users')} />
            <section className="grid gap-4">
                <form
                    role="search"
                    onSubmit={submitSearch}
                    className="grid gap-3 sm:grid-cols-[minmax(12rem,1fr)_12rem_auto]"
                >
                    <label className="relative">
                        <span className="sr-only">{t('Search users')}</span>
                        <Search
                            aria-hidden
                            className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-400"
                        />
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={t('Search by name, email or phone')}
                            className="pl-9"
                        />
                    </label>
                    <label>
                        <span className="sr-only">{t('Filter by status')}</span>
                        <select
                            value={status}
                            onChange={(event) => {
                                setStatus(event.target.value);
                                visit(event.target.value);
                            }}
                            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                        >
                            <option value="">
                                {t('All account statuses')}
                            </option>
                            <option value="pending">{t('Pending')}</option>
                            <option value="approved">{t('Approved')}</option>
                            <option value="rejected">{t('Rejected')}</option>
                            <option value="deactivated">
                                {t('Deactivated')}
                            </option>
                        </select>
                    </label>
                    <Button type="submit" variant="outline">
                        {t('Search')}
                    </Button>
                </form>

                {users.data.length === 0 ? (
                    <EmptyState
                        icon={Search}
                        title={t('No users found')}
                        description={t(
                            'Try changing the search or status filter.',
                        )}
                    />
                ) : (
                    <>
                        <div className="overflow-x-auto rounded-xl border border-line bg-card">
                            <table className="w-full min-w-[880px] text-left text-sm">
                                <thead className="border-b border-line bg-ivory-50 text-xs font-semibold tracking-wide text-ink-500 uppercase">
                                    <tr>
                                        <th className="px-4 py-3">
                                            {t('User')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Role')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Account status')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Plan status')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Created')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Actions')}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line">
                                    {users.data.map((user) => (
                                        <tr key={user.id} className="align-top">
                                            <td className="px-4 py-4">
                                                <p className="font-medium text-navy-900">
                                                    {user.name}
                                                </p>
                                                <p className="text-ink-500">
                                                    {user.email}
                                                </p>
                                                {user.statusNote && (
                                                    <p className="mt-1 max-w-xs text-xs text-ink-500">
                                                        {t('Status note')}:{' '}
                                                        {user.statusNote}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-4 py-4">
                                                {t(
                                                    user.role === 'admin'
                                                        ? 'Admin'
                                                        : 'Investor',
                                                )}
                                            </td>
                                            <td className="px-4 py-4">
                                                <AccountStatusChip
                                                    status={user.status}
                                                />
                                            </td>
                                            <td className="px-4 py-4">
                                                {user.planStatus ? (
                                                    <PlanStatusChip
                                                        status={user.planStatus}
                                                    />
                                                ) : (
                                                    <span className="text-ink-400">
                                                        {t('No plan')}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="text-ink-600 px-4 py-4 whitespace-nowrap">
                                                {user.createdAt
                                                    ? formatDate(
                                                          user.createdAt,
                                                          'short',
                                                      )
                                                    : '—'}
                                            </td>
                                            <td className="px-4 py-4">
                                                <UserActions user={user} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <AdminPagination paginator={users} />
                    </>
                )}
            </section>
        </>
    );
}

AdminUsersIndex.layout = {
    titleKey: 'Users',
} satisfies PageLayoutProps;
