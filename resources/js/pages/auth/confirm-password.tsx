import { Form, Head, setLayoutProps } from '@inertiajs/react';
import {
    authInputClass,
    authLabelClass,
    authPrimaryButtonClass,
} from '@/components/auth/styles';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/lib/i18n';
import { store } from '@/routes/password/confirm';

export default function ConfirmPassword() {
    const { t } = useTranslation();

    setLayoutProps({
        title: t('Confirm your password'),
        description: t(
            'This is a secure area. Please confirm your password before continuing.',
        ),
    });

    return (
        <>
            <Head title={t('Confirm your password')} />

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-5"
            >
                {({ processing, errors }) => (
                    <>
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
                                autoComplete="current-password"
                                autoFocus
                                className={authInputClass}
                            />
                            <InputError message={errors.password} />
                        </div>

                        <Button
                            className={authPrimaryButtonClass}
                            disabled={processing}
                            data-test="confirm-password-button"
                        >
                            {processing && <Spinner />}
                            {t('Confirm')}
                        </Button>
                    </>
                )}
            </Form>
        </>
    );
}
