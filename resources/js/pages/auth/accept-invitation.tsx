import { Form, Head, setLayoutProps } from '@inertiajs/react';
import { ArrowRight, ShieldCheck, TriangleAlert } from 'lucide-react';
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
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/lib/i18n';
import { login } from '@/routes';
import { accept } from '@/routes/invitation';

type Props = {
    /** False for an unknown, used or expired link. */
    valid: boolean;
    token: string;
    email: string | null;
    name: string | null;
    /** An invitation to administer REM INVEST rather than to invest. */
    forAdmin: boolean;
    passwordRules: string;
};

/**
 * Figma 18.1 Accept invitation (task 18): the investor REM invited sets a
 * password and accepts the privacy policy, then lands on the dashboard.
 */
export default function AcceptInvitation({
    valid,
    token,
    email,
    name,
    forAdmin,
    passwordRules,
}: Props) {
    const { t } = useTranslation();

    setLayoutProps({
        title: valid ? t('Accept the invitation') : t('Invitation expired'),
        description: valid
            ? forAdmin
                ? t(
                      'REM has invited you to manage REM INVEST as an administrator. Set a password to activate your account.',
                  )
                : t(
                      'REM has invited you to the private investor portal. Set a password to activate your account.',
                  )
            : t(
                  'This invitation link is invalid or has expired. Ask REM to send you a new one.',
              ),
    });

    if (!valid) {
        return (
            <>
                <Head title={t('Invitation expired')} />
                <div className="flex gap-3 rounded-xl bg-warning-100 px-4 py-3 text-[13px] leading-relaxed text-ink-700">
                    <TriangleAlert
                        className="mt-0.5 size-[18px] shrink-0 text-warning-600"
                        aria-hidden
                    />
                    <p>
                        {t(
                            'Invitation links work once and expire after 7 days. If you have already set your password, just sign in.',
                        )}
                    </p>
                </div>
                <p className="mt-6 text-center text-sm text-ink-500">
                    <TextLink href={login()} className={authLinkClass}>
                        {t('Go to sign in')}
                    </TextLink>
                </p>
            </>
        );
    }

    return (
        <>
            <Head title={t('Accept the invitation')} />

            <div className="mb-6 flex gap-3 rounded-xl bg-champagne-100 px-4 py-3 text-[13px] leading-relaxed text-ink-700">
                <ShieldCheck
                    className="mt-0.5 size-[18px] shrink-0 text-champagne-700"
                    aria-hidden
                />
                <p>
                    {t(
                        'Access is by invitation only. This link works once and is personal to you.',
                    )}
                </p>
            </div>

            <Form
                {...accept.form()}
                transform={(data) => ({ ...data, token, email })}
                resetOnError={['password', 'password_confirmation']}
                disableWhileProcessing
                className="flex flex-col gap-5"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-2">
                            <Label htmlFor="name" className={authLabelClass}>
                                {t('Full name')}
                            </Label>
                            <Input
                                id="name"
                                value={name ?? ''}
                                readOnly
                                className={authInputClass}
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="email" className={authLabelClass}>
                                {t('Email (from the invitation)')}
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                value={email ?? ''}
                                readOnly
                                autoComplete="username"
                                className={authInputClass}
                            />
                            <InputError message={errors.email} />
                        </div>

                        <div className="grid gap-2">
                            <Label
                                htmlFor="password"
                                className={authLabelClass}
                            >
                                {t('New password')}
                            </Label>
                            <PasswordInput
                                id="password"
                                name="password"
                                required
                                autoFocus
                                autoComplete="new-password"
                                passwordrules={passwordRules}
                                aria-describedby="password-hint"
                                className={authInputClass}
                            />
                            <p
                                id="password-hint"
                                className="text-[13px] text-ink-500"
                            >
                                {t('At least 8 characters.')}
                            </p>
                            <InputError message={errors.password} />
                        </div>

                        <div className="grid gap-2">
                            <Label
                                htmlFor="password_confirmation"
                                className={authLabelClass}
                            >
                                {t('Confirm the password')}
                            </Label>
                            <PasswordInput
                                id="password_confirmation"
                                name="password_confirmation"
                                required
                                autoComplete="new-password"
                                className={authInputClass}
                            />
                        </div>

                        <div className="grid gap-2">
                            <div className="flex items-start gap-3">
                                <Checkbox
                                    id="privacy"
                                    name="privacy"
                                    required
                                    className="mt-0.5 size-5 rounded-[6px] border-line-strong bg-white data-[state=checked]:border-navy-900 data-[state=checked]:bg-navy-900"
                                />
                                <Label
                                    htmlFor="privacy"
                                    className="text-[13px] leading-relaxed font-normal text-ink-700"
                                >
                                    {t(
                                        'I agree to the privacy policy and the terms of use.',
                                    )}
                                </Label>
                            </div>
                            <InputError message={errors.privacy} />
                        </div>

                        <Button
                            type="submit"
                            className={authPrimaryButtonClass}
                            data-test="accept-invitation-button"
                        >
                            {processing && <Spinner />}
                            {t('Activate my account')}
                            {!processing && <ArrowRight aria-hidden />}
                        </Button>

                        <p className="text-center text-sm text-ink-500">
                            {t('Already set your password?')}{' '}
                            <TextLink href={login()} className={authLinkClass}>
                                {t('Sign in')}
                            </TextLink>
                        </p>
                    </>
                )}
            </Form>
        </>
    );
}
