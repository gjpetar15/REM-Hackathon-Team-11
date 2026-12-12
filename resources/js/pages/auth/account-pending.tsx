import { Head, Link, setLayoutProps } from '@inertiajs/react';
import { Check, Clock, KeyRound } from 'lucide-react';
import type { ComponentType, SVGProps } from 'react';
import {
    authPrimaryButtonClass,
    authSecondaryButtonClass,
} from '@/components/auth/styles';
import { formatDateTime, useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { logout } from '@/routes';
import { pending } from '@/routes/account';

type Props = {
    name: string;
    email: string;
    requestedAt: string | null;
};

type StepState = 'done' | 'current' | 'upcoming';

// Figma 01b Request pending: the approval gate's page for "pending" accounts.
export default function AccountPending({ name, email, requestedAt }: Props) {
    const { t, locale } = useTranslation();

    // This page draws its own centered header.
    setLayoutProps({ title: '', description: '' });

    const requested = requestedAt ? formatDateTime(requestedAt, locale) : '';

    return (
        <>
            <Head title={t('Request pending')} />

            <div className="flex flex-col items-center text-center">
                <span className="flex size-16 items-center justify-center rounded-full bg-champagne-100">
                    <Clock className="size-7 text-champagne-700" aria-hidden />
                </span>
                <h1 className="mt-5 font-display text-[28px] leading-tight font-semibold text-navy-900">
                    {t('Your request is under review')}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">
                    {t(
                        'Thank you, :name. The REM team will review your request. Sign in again at any time to check its status.',
                        { name: name.split(' ')[0] },
                    )}
                </p>
            </div>

            <ol className="mt-7 rounded-2xl border border-line bg-white p-5">
                <Step
                    state="done"
                    icon={Check}
                    title={t('Request sent')}
                    detail={requested}
                />
                <Step
                    state="current"
                    icon={Clock}
                    title={t('Review by the REM team')}
                    detail={t('In progress')}
                />
                <Step
                    state="upcoming"
                    icon={KeyRound}
                    title={t('Access to the portal')}
                    detail={t('After approval')}
                    last
                />
            </ol>

            <dl className="mt-4 grid gap-3 rounded-2xl border border-line bg-white p-5 text-sm">
                <div className="flex items-center justify-between gap-4">
                    <dt className="text-ink-500">{t('Full name')}</dt>
                    <dd className="font-medium text-ink-900">{name}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                    <dt className="text-ink-500">{t('Email')}</dt>
                    <dd className="truncate font-medium text-ink-900">
                        {email}
                    </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                    <dt className="text-ink-500">{t('Status')}</dt>
                    <dd>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-champagne-100 px-2.5 py-1 text-xs font-medium text-champagne-700">
                            <span
                                className="size-1.5 rounded-full bg-champagne-500"
                                aria-hidden
                            />
                            {t('Awaiting approval')}
                        </span>
                    </dd>
                </div>
            </dl>

            <div className="mt-6 flex flex-col gap-3">
                <Link
                    href={pending()}
                    className={cn(
                        authPrimaryButtonClass,
                        'inline-flex items-center justify-center',
                    )}
                >
                    {t('Refresh status')}
                </Link>
                <Link
                    href={logout()}
                    as="button"
                    className={authSecondaryButtonClass}
                >
                    {t('Log out')}
                </Link>
            </div>

            <p className="mt-6 text-center text-[13px] text-ink-500">
                {t('Questions? Contact your REM advisor.')}
            </p>
        </>
    );
}

function Step({
    state,
    icon: Icon,
    title,
    detail,
    last = false,
}: {
    state: StepState;
    icon: ComponentType<SVGProps<SVGSVGElement>>;
    title: string;
    detail: string;
    last?: boolean;
}) {
    return (
        <li className="flex gap-3">
            <div className="flex flex-col items-center gap-1">
                <span
                    className={cn(
                        'flex size-7 items-center justify-center rounded-full',
                        state === 'done' && 'bg-emerald-600 text-white',
                        state === 'current' && 'bg-champagne-500 text-white',
                        state === 'upcoming' && 'bg-ivory-200 text-ink-400',
                    )}
                >
                    <Icon className="size-4" aria-hidden />
                </span>
                {!last && (
                    <span
                        aria-hidden
                        className={cn(
                            'h-5 w-0.5',
                            state === 'done' ? 'bg-emerald-300' : 'bg-line',
                        )}
                    />
                )}
            </div>
            <div className="pt-1">
                <p
                    className={cn(
                        'text-sm font-medium',
                        state === 'upcoming' ? 'text-ink-500' : 'text-ink-900',
                    )}
                >
                    {title}
                </p>
                <p
                    className={cn(
                        'text-[13px]',
                        state === 'current'
                            ? 'font-medium text-champagne-700'
                            : 'text-ink-500',
                    )}
                >
                    {detail}
                </p>
            </div>
        </li>
    );
}
