import { Form, Head, setLayoutProps } from '@inertiajs/react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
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
import { store } from '@/routes/register';

type Props = {
    passwordRules: string;
};

// Figma 01a Sign up – request access. New accounts start as "pending".
export default function Register({ passwordRules }: Props) {
    const { t } = useTranslation();

    setLayoutProps({
        title: t('Request access'),
        description: t(
            'Fill in your details. The REM team reviews every request before you get access to the portal.',
        ),
    });

    return (
        <>
            <Head title={t('Request access')} />

            <div className="mb-6 flex gap-3 rounded-xl bg-champagne-100 px-4 py-3 text-[13px] leading-relaxed text-ink-700">
                <ShieldCheck
                    className="mt-0.5 size-[18px] shrink-0 text-champagne-700"
                    aria-hidden
                />
                <p>
                    {t(
                        'New accounts are approved manually by the REM team. You can sign in at any time to check the status of your request.',
                    )}
                </p>
            </div>

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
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
                                name="name"
                                type="text"
                                required
                                autoFocus
                                autoComplete="name"
                                className={authInputClass}
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="email" className={authLabelClass}>
                                {t('Email')}
                            </Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                required
                                autoComplete="email"
                                placeholder={t('name@example.com')}
                                className={authInputClass}
                            />
                            <InputError message={errors.email} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="phone" className={authLabelClass}>
                                {t('Phone (optional)')}
                            </Label>
                            <Input
                                id="phone"
                                name="phone"
                                type="tel"
                                inputMode="tel"
                                autoComplete="tel"
                                placeholder="+389 70 123 456"
                                className={authInputClass}
                            />
                            <InputError message={errors.phone} />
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
                            data-test="register-user-button"
                        >
                            {processing && <Spinner />}
                            {t('Send request')}
                            {!processing && <ArrowRight aria-hidden />}
                        </Button>

                        <p className="text-center text-sm text-ink-500">
                            {t('Already have an account?')}{' '}
                            <TextLink href={login()} className={authLinkClass}>
                                {t('Sign in instead')}
                            </TextLink>
                        </p>
                    </>
                )}
            </Form>
        </>
    );
}
