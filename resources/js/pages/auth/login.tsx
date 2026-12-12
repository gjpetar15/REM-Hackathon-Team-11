import { Form, Head, setLayoutProps } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import {
    authInputClass,
    authLabelClass,
    authLinkClass,
    authPrimaryButtonClass,
} from '@/components/auth/styles';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/lib/i18n';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

// Figma 01 Login.
export default function Login({ status, canResetPassword }: Props) {
    const { t } = useTranslation();

    setLayoutProps({
        title: t('Welcome'),
        description: t('Sign in to access your investment portfolio.'),
    });

    return (
        <>
            <Head title={t('Log in')} />

            {status && (
                <div
                    role="status"
                    className="mb-6 rounded-xl bg-champagne-100 px-4 py-3 text-sm text-ink-700"
                >
                    {status}
                </div>
            )}

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-5"
            >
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

                        <div className="grid gap-2">
                            <Label
                                htmlFor="password"
                                className={authLabelClass}
                            >
                                {t('Password')}
                            </Label>
                            <PasswordInput
                                id="password"
                                name="password"
                                required
                                autoComplete="current-password"
                                className={authInputClass}
                            />
                            <InputError message={errors.password} />
                        </div>

                        {canResetPassword && (
                            <TextLink
                                href={request()}
                                className={`-mt-1 self-end text-sm ${authLinkClass}`}
                            >
                                {t('Forgot password?')}
                            </TextLink>
                        )}

                        <Button
                            type="submit"
                            className={authPrimaryButtonClass}
                            disabled={processing}
                            data-test="login-button"
                        >
                            {processing && <Spinner />}
                            {t('Sign in')}
                            {!processing && <ArrowRight aria-hidden />}
                        </Button>

                        <p className="text-center text-sm text-ink-500">
                            {t("Don't have an account?")}{' '}
                            <TextLink
                                href={register()}
                                className={authLinkClass}
                            >
                                {t('Request access')}
                            </TextLink>
                        </p>
                    </>
                )}
            </Form>
        </>
    );
}
