import { Head, Link, setLayoutProps } from '@inertiajs/react';
import { CircleX } from 'lucide-react';
import { authSecondaryButtonClass } from '@/components/auth/styles';
import { useTranslation } from '@/lib/i18n';
import { logout } from '@/routes';

// The approval gate's page for "rejected" accounts, with the admin's reason.
export default function AccountDeclined({ reason }: { reason: string | null }) {
    const { t } = useTranslation();

    // This page draws its own centered header.
    setLayoutProps({ title: '', description: '' });

    return (
        <>
            <Head title={t('Request declined')} />

            <div className="flex flex-col items-center text-center">
                <span className="flex size-16 items-center justify-center rounded-full bg-danger-100">
                    <CircleX className="size-7 text-danger-600" aria-hidden />
                </span>
                <h1 className="mt-5 font-display text-[28px] leading-tight font-semibold text-navy-900">
                    {t('Request declined')}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">
                    {t(
                        'REM has declined your request for access to the investor portal.',
                    )}
                </p>
            </div>

            {reason && (
                <div className="mt-6 rounded-2xl border border-line bg-white p-5">
                    <p className="text-xs font-semibold tracking-wider text-ink-500 uppercase">
                        {t('Reason')}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-900">
                        {reason}
                    </p>
                </div>
            )}

            <p className="mt-6 text-center text-[13px] text-ink-500">
                {t('Contact REM if you think this is a mistake.')}
            </p>

            <Link
                href={logout()}
                as="button"
                className={`mt-6 ${authSecondaryButtonClass}`}
            >
                {t('Log out')}
            </Link>
        </>
    );
}
