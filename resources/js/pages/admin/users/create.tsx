import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Info, Send } from 'lucide-react';
import type { FormEvent } from 'react';
import { AdminFormField } from '@/components/admin/form-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/lib/i18n';
import { index as usersIndex, store } from '@/routes/admin/users';
import type { PageLayoutProps } from '@/types';

type Props = {
    today: string;
    inviteValidDays: number;
};

type InviteForm = {
    name: string;
    email: string;
    phone: string;
    locale: 'mk' | 'en';
    amount_eur: string;
    paid_on: string;
    reference: string;
};

const fieldClass = 'h-11';

/**
 * Admin → New investor (task 18, Figma 18.9): registration is by invitation
 * only. The admin enters the investor and the first payment; the investor
 * gets an email with a one-time link to set a password.
 */
export default function AdminUsersCreate({ today, inviteValidDays }: Props) {
    const { t } = useTranslation();
    const form = useForm<InviteForm>({
        name: '',
        email: '',
        phone: '',
        locale: 'mk',
        amount_eur: '',
        paid_on: today,
        reference: '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(store().url);
    };

    return (
        <>
            <Head title={t('New investor')} />
            <div className="grid max-w-2xl gap-5">
                <Link
                    href={usersIndex()}
                    className="inline-flex w-fit items-center gap-2 text-sm font-medium text-ink-700 hover:text-navy-900"
                >
                    <ArrowLeft aria-hidden className="size-4" />
                    {t('Back to investors')}
                </Link>

                <form
                    onSubmit={submit}
                    className="grid gap-6 rounded-2xl border border-line bg-card p-5 md:p-6"
                >
                    <fieldset className="grid gap-4">
                        <legend className="mb-3 font-semibold text-navy-900">
                            {t('Investor')}
                        </legend>
                        <AdminFormField
                            id="name"
                            label={t('Full name')}
                            error={form.errors.name}
                        >
                            <Input
                                id="name"
                                required
                                autoComplete="off"
                                value={form.data.name}
                                onChange={(event) =>
                                    form.setData('name', event.target.value)
                                }
                                className={fieldClass}
                            />
                        </AdminFormField>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <AdminFormField
                                id="email"
                                label={t('Email')}
                                error={form.errors.email}
                            >
                                <Input
                                    id="email"
                                    type="email"
                                    required
                                    autoComplete="off"
                                    value={form.data.email}
                                    onChange={(event) =>
                                        form.setData(
                                            'email',
                                            event.target.value,
                                        )
                                    }
                                    className={fieldClass}
                                />
                            </AdminFormField>
                            <AdminFormField
                                id="phone"
                                label={t('Phone (optional)')}
                                error={form.errors.phone}
                            >
                                <Input
                                    id="phone"
                                    type="tel"
                                    autoComplete="off"
                                    value={form.data.phone}
                                    onChange={(event) =>
                                        form.setData(
                                            'phone',
                                            event.target.value,
                                        )
                                    }
                                    className={fieldClass}
                                />
                            </AdminFormField>
                        </div>
                        <AdminFormField
                            id="locale"
                            label={t('Language of the invitation')}
                            error={form.errors.locale}
                        >
                            <select
                                id="locale"
                                value={form.data.locale}
                                onChange={(event) =>
                                    form.setData(
                                        'locale',
                                        event.target.value as 'mk' | 'en',
                                    )
                                }
                                className="h-11 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="mk">{t('Macedonian')}</option>
                                <option value="en">{t('English')}</option>
                            </select>
                        </AdminFormField>
                    </fieldset>

                    <fieldset className="grid gap-4">
                        <legend className="mb-3 font-semibold text-navy-900">
                            {t('First payment')}
                        </legend>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <AdminFormField
                                id="amount_eur"
                                label={t('Amount paid (€)')}
                                error={form.errors.amount_eur}
                            >
                                <Input
                                    id="amount_eur"
                                    type="number"
                                    min="1"
                                    step="0.01"
                                    required
                                    inputMode="decimal"
                                    value={form.data.amount_eur}
                                    onChange={(event) =>
                                        form.setData(
                                            'amount_eur',
                                            event.target.value,
                                        )
                                    }
                                    className={fieldClass}
                                />
                            </AdminFormField>
                            <AdminFormField
                                id="paid_on"
                                label={t('Payment date')}
                                error={form.errors.paid_on}
                            >
                                <Input
                                    id="paid_on"
                                    type="date"
                                    required
                                    max={today}
                                    value={form.data.paid_on}
                                    onChange={(event) =>
                                        form.setData(
                                            'paid_on',
                                            event.target.value,
                                        )
                                    }
                                    className={fieldClass}
                                />
                            </AdminFormField>
                        </div>
                        <AdminFormField
                            id="reference"
                            label={t('Bank reference (optional)')}
                            error={form.errors.reference}
                        >
                            <Input
                                id="reference"
                                autoComplete="off"
                                value={form.data.reference}
                                onChange={(event) =>
                                    form.setData(
                                        'reference',
                                        event.target.value,
                                    )
                                }
                                className={fieldClass}
                            />
                        </AdminFormField>
                    </fieldset>

                    <p className="flex gap-2.5 rounded-xl bg-ivory-100 px-4 py-3 text-sm text-ink-700">
                        <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
                        {t(
                            'We email the investor a one-time link to set a password. It is valid for :days days; you can send a new one or copy the link from the investor page.',
                            { days: inviteValidDays },
                        )}
                    </p>

                    <div className="flex flex-wrap gap-3">
                        <Button
                            type="submit"
                            size="lg"
                            disabled={form.processing}
                        >
                            <Send aria-hidden />
                            {t('Create and send the invitation')}
                        </Button>
                        <Button
                            asChild
                            type="button"
                            size="lg"
                            variant="outline"
                        >
                            <Link href={usersIndex()}>{t('Cancel')}</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

AdminUsersCreate.layout = {
    titleKey: 'New investor',
} satisfies PageLayoutProps;
