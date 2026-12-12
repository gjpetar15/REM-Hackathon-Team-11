import { Head, Link, router, useForm } from '@inertiajs/react';
import { Check, MailCheck, UserRoundSearch, X } from 'lucide-react';
import type { FormEvent } from 'react';
import {
    AdminPagination,
    type AdminPaginator,
} from '@/components/admin/pagination';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import {
    approve,
    index as accessRequestsIndex,
    reject,
} from '@/routes/admin/access-requests';
import type { PageLayoutProps } from '@/types';

type AccessRequest = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    createdAt: string | null;
    emailVerifiedAt: string | null;
};

type Props = {
    requests: AdminPaginator<AccessRequest>;
    pendingCount: number;
};

function RequestCard({ request }: { request: AccessRequest }) {
    const { t } = useTranslation();
    const { formatDate } = useFormat();
    const rejectForm = useForm({ reason: '' });

    const accept = () =>
        router.post(approve(request.id), {}, { preserveScroll: true });

    const decline = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        rejectForm.post(reject(request.id).url(), {
            preserveScroll: true,
            onSuccess: () => rejectForm.reset(),
        });
    };

    return (
        <article className="grid gap-4 rounded-xl border border-line bg-card p-4 md:grid-cols-[1fr_auto] md:items-start md:p-5">
            <div className="grid gap-4">
                <div>
                    <h2 className="font-semibold text-navy-900">
                        {request.name}
                    </h2>
                    <p className="text-sm text-ink-500">{request.email}</p>
                </div>
                <dl className="grid gap-3 text-sm sm:grid-cols-3">
                    <div>
                        <dt className="text-ink-500">{t('Phone')}</dt>
                        <dd className="mt-0.5 font-medium text-ink-900">
                            {request.phone || t('Not provided')}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-ink-500">{t('Sign-up date')}</dt>
                        <dd className="mt-0.5 font-medium text-ink-900">
                            {request.createdAt
                                ? formatDate(request.createdAt, 'long')
                                : '—'}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-ink-500">
                            {t('Email verification')}
                        </dt>
                        <dd className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-ink-900">
                            {request.emailVerifiedAt ? (
                                <>
                                    <MailCheck
                                        aria-hidden
                                        className="size-4 text-emerald-700"
                                    />
                                    {t('Confirmed')}
                                </>
                            ) : (
                                t('Not confirmed')
                            )}
                        </dd>
                    </div>
                </dl>
            </div>

            <div className="grid gap-3 md:w-72">
                <div className="flex gap-2">
                    <Button
                        type="button"
                        onClick={accept}
                        className="flex-1 bg-emerald-700 text-white hover:bg-emerald-800"
                    >
                        <Check aria-hidden />
                        {t('Approve')}
                    </Button>
                    <Button
                        type="submit"
                        form={`reject-${request.id}`}
                        variant="destructive"
                        className="flex-1"
                    >
                        <X aria-hidden />
                        {t('Reject')}
                    </Button>
                </div>
                <form
                    id={`reject-${request.id}`}
                    onSubmit={decline}
                    className="grid gap-1.5"
                >
                    <label
                        htmlFor={`reason-${request.id}`}
                        className="text-ink-600 text-xs font-medium"
                    >
                        {t('Optional reason for rejection')}
                    </label>
                    <textarea
                        id={`reason-${request.id}`}
                        value={rejectForm.data.reason}
                        onChange={(event) =>
                            rejectForm.setData('reason', event.target.value)
                        }
                        maxLength={2000}
                        rows={2}
                        className="w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    />
                    {rejectForm.errors.reason && (
                        <p className="text-sm text-danger-600">
                            {rejectForm.errors.reason}
                        </p>
                    )}
                </form>
            </div>
        </article>
    );
}

export default function AdminAccessRequestsIndex({
    requests,
    pendingCount,
}: Props) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Access requests')} />

            <section className="grid gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-ink-500">
                        {t(':count pending', { count: pendingCount })}
                    </p>
                    <Link
                        href={accessRequestsIndex()}
                        className="text-sm font-medium text-champagne-700 underline-offset-4 hover:underline"
                    >
                        {t('Refresh list')}
                    </Link>
                </div>

                {requests.data.length === 0 ? (
                    <EmptyState
                        icon={UserRoundSearch}
                        title={t('No pending access requests')}
                        description={t(
                            'New sign-ups will appear here for review.',
                        )}
                    />
                ) : (
                    <div className="grid gap-3">
                        {requests.data.map((request) => (
                            <RequestCard key={request.id} request={request} />
                        ))}
                        <AdminPagination paginator={requests} />
                    </div>
                )}
            </section>
        </>
    );
}

AdminAccessRequestsIndex.layout = {
    titleKey: 'Access requests',
} satisfies PageLayoutProps;
