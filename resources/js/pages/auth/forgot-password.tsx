import { Form, Head, setLayoutProps } from '@inertiajs/react';
import {
    authInputClass,
    authLabelClass,
    authLinkClass,
    authPrimaryButtonClass,
} from '@/components/auth/styles';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/lib/i18n';
import { login } from '@/routes';
import { email } from '@/routes/password';

// The answer is the same whether or not the email has an account
// (PasswordResetLinkResponse), so nobody can probe who is an investor.
export default function ForgotPassword({ status }: { status?: string }) {
    const { t } = useTranslation();

    setLayoutProps({
        title: t('Forgot password'),
        description: t(
            'Enter your email and we will send you a link to set a new password.',
        ),
    });

    return (
        <>
            <Head title={t('Forgot password')} />

            {status && (
                <div
                    role="status"
                    className="mb-6 rounded-xl bg-champagne-100 px-4 py-3 text-sm text-ink-700"
                >
                    {status}
                </div>
            )}

            <Form {...email.form()} className="flex flex-col gap-5">
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-2">
                            <Label htmlFor="email" className={authLabelClass}>
                                {t('Email')}
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                name="email"
                                required
                                autoFocus
                                autoComplete="email"
                                placeholder={t('name@example.com')}
                                className={authInputClass}
                            />
                            <InputError message={errors.email} />
                        </div>

                        <Button
                            className={authPrimaryButtonClass}
                            disabled={processing}
                            data-test="email-password-reset-link-button"
                        >
                            {processing && <Spinner />}
                            {t('Send reset link')}
                        </Button>
                    </>
                )}
            </Form>

            <p className="mt-6 text-center text-sm">
                <TextLink href={login()} className={authLinkClass}>
                    {t('Back to sign in')}
                </TextLink>
            </p>
        </>
    );
}
