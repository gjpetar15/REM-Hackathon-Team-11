import { Head, Link, router } from '@inertiajs/react';
import { ChevronRight, Search, UserPlus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { AccountStatusChip } from '@/components/admin/account-status-chip';
import {
    AdminPagination,
    type AdminPaginator,
} from '@/components/admin/pagination';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import {
    create as usersCreate,
    index as usersIndex,
    show as usersShow,
} from '@/routes/admin/users';
import type { AccountStatus, Role } from '@/types/auth';
import type { PageLayoutProps } from '@/types';
import type { Balance } from '@/types/investments';

type AdminUser = {
    id: number;
    name: string;
    email: string;
    role: Role;
    status: AccountStatus;
    invitedAt: string | null;
    balance: Balance | null;
    createdAt: string | null;
    isSelf: boolean;
};

type Props = {
    users: AdminPaginator<AdminUser>;
    filters: { search: string; status: string };
    counts: Partial<Record<AccountStatus, number>>;
};

const statusFilters: { value: '' | AccountStatus; labelKey: string }[] = [
    { value: '', labelKey: 'All' },
    { value: 'approved', labelKey: 'Active investors' },
    { value: 'pending', labelKey: 'Invited investors' },
    { value: 'deactivated', labelKey: 'Deactivated investors' },
];

/**
 * Admin → Investors (tasks 14 and 18, Figma 18.9): every account with its
 * balance; investors join only through "New investor" (invitation).
 */
export default function AdminUsersIndex({ users, filters, counts }: Props) {
    const { t } = useTranslation();
    const { formatDate, formatEUR } = useFormat();
    const [search, setSearch] = useState(filters.search);
    const total = Object.values(counts).reduce(
        (sum, count) => sum + (count ?? 0),
        0,
    );

    const visit = (status = filters.status, nextSearch = search) => {
        router.get(
            usersIndex.url(),
            {
                search: nextSearch.trim() || undefined,
                status: status || undefined,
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
                <p className="text-sm text-ink-500">
                    {t(
                        'Investors and admins join by invitation only. Create the account (an investor starts with their first payment) and REM sends the invitation.',
                    )}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                    <div
                        className="flex flex-wrap gap-2"
                        role="group"
                        aria-label={t('Filter by status')}
                    >
                        {statusFilters.map((filter) => {
                            const active = filters.status === filter.value;
                            const count =
                                filter.value === ''
                                    ? total
                                    : (counts[filter.value] ?? 0);

                            return (
                                <button
                                    key={filter.value || 'all'}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => visit(filter.value)}
                                    className={cn(
                                        'min-h-9 rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                        active
                                            ? 'border-navy-900 bg-navy-900 text-ivory-50'
                                            : 'border-line bg-card text-ink-700 hover:border-line-strong',
                                    )}
                                >
                                    {t(filter.labelKey)} · {count}
                                </button>
                            );
                        })}
                    </div>

                    <form
                        role="search"
                        onSubmit={submitSearch}
                        className="ml-auto flex min-w-0 flex-1 gap-2 sm:max-w-xs"
                    >
                        <label className="relative min-w-0 flex-1">
                            <span className="sr-only">{t('Search users')}</span>
                            <Search
                                aria-hidden
                                className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-400"
                            />
                            <Input
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder={t(
                                    'Search by name, email or phone',
                                )}
                                className="pl-9"
                            />
                        </label>
                    </form>

                    <Button asChild>
                        <Link href={usersCreate()}>
                            <UserPlus aria-hidden />
                            {t('New user')}
                        </Link>
                    </Button>
                </div>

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
                            <table className="stack-table w-full min-w-[860px] text-left text-sm">
                                <thead className="border-b border-line bg-ivory-50 text-xs font-semibold tracking-wide text-ink-500 uppercase">
                                    <tr>
                                        <th className="px-4 py-3">
                                            {t('User')}
                                        </th>
                                        <th className="px-4 py-3">
                                            {t('Account status')}
                                        </th>
                                        <th className="px-4 py-3 text-right">
                                            {t('Paid in')}
                                        </th>
                                        <th className="px-4 py-3 text-right">
                                            {t('Confirmed by REM')}
                                        </th>
                                        <th className="px-4 py-3 text-right">
                                            {t('Unallocated')}
                                        </th>
                                        <th className="px-4 py-3">
                                            <span className="sr-only">
                                                {t('Open')}
                                            </span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line">
                                    {users.data.map((user) => (
                                        <tr
                                            key={user.id}
                                            className="transition-colors hover:bg-ivory-50"
                                        >
                                            <td className="px-4 py-3.5">
                                                <Link
                                                    href={usersShow(user.id)}
                                                    className="font-medium text-navy-900 hover:underline"
                                                >
                                                    {user.name}
                                                </Link>
                                                <p className="text-ink-500">
                                                    {user.email}
                                                    {user.role === 'admin' &&
                                                        ` · ${t('Admin')}`}
                                                </p>
                                            </td>
                                            <td
                                                data-label={t('Account status')}
                                                className="px-4 py-3.5"
                                            >
                                                <div>
                                                    <AccountStatusChip
                                                        status={user.status}
                                                    />
                                                    {user.status ===
                                                        'pending' &&
                                                        user.invitedAt && (
                                                            <p className="mt-1 text-xs text-ink-500">
                                                                {t(
                                                                    'Invited on :date',
                                                                    {
                                                                        date: formatDate(
                                                                            user.invitedAt,
                                                                            'short',
                                                                        ),
                                                                    },
                                                                )}
                                                            </p>
                                                        )}
                                                </div>
                                            </td>
                                            <td
                                                data-label={t('Paid in')}
                                                className="px-4 py-3.5 text-right tabular-nums"
                                            >
                                                {user.balance
                                                    ? formatEUR(
                                                          user.balance.paidEur,
                                                      )
                                                    : '—'}
                                            </td>
                                            <td
                                                data-label={t(
                                                    'Confirmed by REM',
                                                )}
                                                className="px-4 py-3.5 text-right tabular-nums"
                                            >
                                                {user.balance
                                                    ? formatEUR(
                                                          user.balance
                                                              .confirmedEur,
                                                      )
                                                    : '—'}
                                            </td>
                                            <td
                                                data-label={t('Unallocated')}
                                                className={cn(
                                                    'px-4 py-3.5 text-right tabular-nums',
                                                    user.balance &&
                                                        user.balance
                                                            .unallocatedEur >
                                                            0 &&
                                                        'font-semibold text-champagne-700',
                                                )}
                                            >
                                                {user.balance
                                                    ? formatEUR(
                                                          user.balance
                                                              .unallocatedEur,
                                                      )
                                                    : '—'}
                                            </td>
                                            <td
                                                data-stack="hide"
                                                className="px-4 py-3.5 text-right"
                                            >
                                                <Link
                                                    href={usersShow(user.id)}
                                                    className="inline-flex size-9 items-center justify-center rounded-full text-ink-500 hover:bg-ivory-100 hover:text-navy-900"
                                                >
                                                    <ChevronRight
                                                        aria-hidden
                                                        className="size-4"
                                                    />
                                                    <span className="sr-only">
                                                        {t('Open :name', {
                                                            name: user.name,
                                                        })}
                                                    </span>
                                                </Link>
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
