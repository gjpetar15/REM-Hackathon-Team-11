import { Form, Head, Link, setLayoutProps } from '@inertiajs/react';
import { MailCheck } from 'lucide-react';
import {
    authPrimaryButtonClass,
    authSecondaryButtonClass,
} from '@/components/auth/styles';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/lib/i18n';
import { logout } from '@/routes';
import { send } from '@/routes/verification';

// Confirm a new email address (e.g. after changing it in the settings).
// Invited investors never see this: accepting the invitation confirms the
// email (task 18).
export default function VerifyEmail({ status }: { status?: string }) {
    const { t } = useTranslation();

    setLayoutProps({
        title: t('Confirm your email'),
        description: t('Confirm your email address to continue.'),
    });

    return (
        <>
            <Head title={t('Confirm your email')} />

            <div className="flex gap-3 rounded-2xl border border-line bg-white p-5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-champagne-100">
                    <MailCheck
                        className="size-5 text-champagne-700"
                        aria-hidden
                    />
                </span>
                <p className="text-sm leading-relaxed text-ink-700">
                    {t(
                        'We sent a confirmation link to your email. Open it to continue to the portal.',
                    )}
                </p>
            </div>

            {status === 'verification-link-sent' && (
                <p
                    role="status"
                    className="mt-4 rounded-xl bg-emerald-100 px-4 py-3 text-sm text-emerald-700"
                >
                    {t(
                        'A new confirmation link has been sent to your email address.',
                    )}
                </p>
            )}

            <Form {...send.form()} className="mt-6 flex flex-col gap-3">
                {({ processing }) => (
                    <>
                        <Button
                            disabled={processing}
                            className={authPrimaryButtonClass}
                        >
                            {processing && <Spinner />}
                            {t('Resend confirmation email')}
                        </Button>
                        <Link
                            href={logout()}
                            as="button"
                            className={authSecondaryButtonClass}
                        >
                            {t('Log out')}
                        </Link>
                    </>
                )}
            </Form>
        </>
    );
}
