import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Info, Send, ShieldCheck, UserRound } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { FormEvent } from 'react';
import { AdminFormField } from '@/components/admin/form-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { index as usersIndex, store } from '@/routes/admin/users';
import type { PageLayoutProps } from '@/types';

type Props = {
    today: string;
    inviteValidDays: number;
};

type AccountType = 'investor' | 'admin';

type InviteForm = {
    role: AccountType;
    name: string;
    email: string;
    phone: string;
    locale: 'mk' | 'en';
    amount_eur: string;
    paid_on: string;
    reference: string;
};

const fieldClass = 'h-11';

/** The two kinds of account an admin can create. */
function AccountTypeChoice({
    value,
    onChange,
}: {
    value: AccountType;
    onChange: (value: AccountType) => void;
}) {
    const { t } = useTranslation();
    const options: {
        value: AccountType;
        icon: LucideIcon;
        title: string;
        text: string;
    }[] = [
        {
            value: 'investor',
            icon: UserRound,
            title: t('Investor'),
            text: t('Allocates the money paid to REM across projects.'),
        },
        {
            value: 'admin',
            icon: ShieldCheck,
            title: t('Administrator'),
            text: t(
                'Manages users, payments, confirmations, projects and news.',
            ),
        },
    ];

    return (
        <fieldset className="grid gap-3">
            <legend className="mb-3 font-semibold text-navy-900">
                {t('Account type')}
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
                {options.map((option) => {
                    const Icon = option.icon;
                    const selected = option.value === value;

                    return (
                        <label
                            key={option.value}
                            className={cn(
                                'flex cursor-pointer gap-3 rounded-xl border bg-card p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                                selected
                                    ? 'border-navy-900 ring-1 ring-navy-900'
                                    : 'border-line hover:border-line-strong',
                            )}
                        >
                            <input
                                type="radio"
                                name="role"
                                value={option.value}
                                checked={selected}
                                onChange={() => onChange(option.value)}
                                className="sr-only"
                            />
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ivory-100 text-navy-800">
                                <Icon aria-hidden className="size-4" />
                            </span>
                            <span className="min-w-0">
                                <span className="block font-semibold text-navy-900">
                                    {option.title}
                                </span>
                                <span className="mt-0.5 block text-xs text-ink-500">
                                    {option.text}
                                </span>
                            </span>
                        </label>
                    );
                })}
            </div>
        </fieldset>
    );
}

/**
 * Admin → New user (task 18): registration is by invitation only. An
 * investor comes with the first payment; an admin only needs a name, an
 * email and the language of the invitation. Either gets an email with a
 * one-time link to set a password. Existing accounts never change role.
 */
export default function AdminUsersCreate({ today, inviteValidDays }: Props) {
    const { t } = useTranslation();
    const form = useForm<InviteForm>({
        role: 'investor',
        name: '',
        email: '',
        phone: '',
        locale: 'mk',
        amount_eur: '',
        paid_on: today,
        reference: '',
    });

    const isInvestor = form.data.role === 'investor';

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(store().url);
    };

    return (
        <>
            <Head title={t('New user')} />
            <div className="grid max-w-2xl gap-5">
                <Link
                    href={usersIndex()}
                    className="inline-flex w-fit items-center gap-2 text-sm font-medium text-ink-700 hover:text-navy-900"
                >
                    <ArrowLeft aria-hidden className="size-4" />
                    {t('Back to users')}
                </Link>

                <form
                    onSubmit={submit}
                    className="grid gap-6 rounded-2xl border border-line bg-card p-5 md:p-6"
                >
                    <AccountTypeChoice
                        value={form.data.role}
                        onChange={(role) => form.setData('role', role)}
                    />
                    {form.errors.role && (
                        <p className="-mt-3 text-sm text-danger-600">
                            {form.errors.role}
                        </p>
                    )}

                    <fieldset className="grid gap-4">
                        <legend className="mb-3 font-semibold text-navy-900">
                            {isInvestor ? t('Investor') : t('Administrator')}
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
                        <div
                            className={cn(
                                'grid gap-4',
                                isInvestor && 'sm:grid-cols-2',
                            )}
                        >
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
                            {isInvestor && (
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
                            )}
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

                    {isInvestor && (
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
                    )}

                    <p className="flex gap-2.5 rounded-xl bg-ivory-100 px-4 py-3 text-sm text-ink-700">
                        <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
                        {t(
                            'We email a one-time link to set a password. It is valid for :days days; you can send a new one or copy the link from the user page.',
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
    titleKey: 'New user',
} satisfies PageLayoutProps;
