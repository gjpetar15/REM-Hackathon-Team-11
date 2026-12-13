import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ChevronRight,
    KeyRound,
    Languages,
    LogOut,
    Mail,
    ShieldCheck,
    ShieldQuestion,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import LanguageSwitch from '@/components/language-switch';
import { NotificationSettings } from '@/components/notifications/notification-settings';
import type { NotificationSettingsData } from '@/components/notifications/notification-settings';
import { PrivacySetting } from '@/components/profile/privacy-setting';
import { VisibilityBadge } from '@/components/profile/visibility-badge';
import { BrainsterCredit } from '@/components/shell/brainster-credit';
import { Button } from '@/components/ui/button';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useInitials } from '@/hooks/use-initials';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { logout } from '@/routes';
import { index as adminIndex } from '@/routes/admin';
import { update as updateName } from '@/routes/profile/name';
import { update as updateVisibility } from '@/routes/profile/visibility';
import { edit as editSecurity } from '@/routes/security';
import type { PageLayoutProps, User } from '@/types';

type Visibility = User['visibility'];

type Props = {
    /** The investor's own alias (users.public_alias). */
    publicAlias: string | null;
    /** What PublicInvestorResource returns for this investor right now. */
    publicDisplayName: string;
    /** Reminder emails and push on this device (task 18). */
    notifications: NotificationSettingsData;
};

const row =
    'flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset';

function RowLabel({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
    return (
        <>
            <Icon aria-hidden className="size-5 shrink-0 text-ink-700" />
            <span className="text-sm font-medium whitespace-nowrap text-navy-900">
                {label}
            </span>
        </>
    );
}

function Chevron({ className }: { className?: string }) {
    return (
        <ChevronRight
            aria-hidden
            className={cn('size-4 shrink-0 text-ink-400', className)}
        />
    );
}

function SettingsList({ children }: { children: ReactNode }) {
    return (
        <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
            {children}
        </div>
    );
}

/**
 * Profile & privacy (brief §03), built to the Figma frame "Мој профил":
 * identity card, name, privacy setting with live preview, then language,
 * email, privacy policy and sign-out.
 */
export default function ProfileShow({
    publicAlias,
    publicDisplayName,
    notifications,
}: Props) {
    const { auth } = usePage().props;
    const { t } = useTranslation();
    const getInitials = useInitials();
    const user = auth.user;
    const isAdmin = user.role === 'admin' && user.account_status === 'approved';

    const nameForm = useForm({ name: user.name });
    const [visibility, setVisibility] = useState<Visibility>(user.visibility);
    const [savingVisibility, setSavingVisibility] = useState(false);

    // Same rule as User::publicDisplayName() / PublicInvestorResource, so the
    // preview changes the moment a card is chosen; the server value is the
    // fallback when there is no alias.
    const previewName =
        visibility === 'visible'
            ? user.name
            : publicAlias
              ? t('Anonymous investor #:alias', { alias: publicAlias })
              : publicDisplayName;

    const saveName = (event: FormEvent) => {
        event.preventDefault();
        nameForm.patch(updateName.url(), { preserveScroll: true });
    };

    const changeVisibility = (next: Visibility) => {
        if (next === visibility) {
            return;
        }

        const previous = visibility;
        setVisibility(next);
        router.patch(
            updateVisibility.url(),
            { visibility: next },
            {
                preserveScroll: true,
                onStart: () => setSavingVisibility(true),
                onError: () => setVisibility(previous),
                onFinish: () => setSavingVisibility(false),
            },
        );
    };

    return (
        <>
            <Head title={t('My profile')} />

            <div className="mx-auto grid max-w-2xl gap-5">
                <section className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-card px-4 py-6 text-center">
                    <span
                        aria-hidden
                        className="flex size-16 items-center justify-center rounded-full bg-champagne-500 text-lg font-semibold text-navy-900"
                    >
                        {getInitials(user.name)}
                    </span>
                    <h2 className="mt-1 text-lg font-semibold text-navy-900">
                        {user.name}
                    </h2>
                    <VisibilityBadge visibility={visibility} />
                    <p className="text-xs text-ink-500">{user.email}</p>
                </section>

                <form onSubmit={saveName} className="grid gap-2">
                    <Label htmlFor="name" className="text-ink-700">
                        {t('Full name')}
                    </Label>
                    <div className="flex gap-2">
                        <Input
                            id="name"
                            name="name"
                            autoComplete="name"
                            required
                            maxLength={255}
                            value={nameForm.data.name}
                            onChange={(event) =>
                                nameForm.setData('name', event.target.value)
                            }
                            aria-invalid={Boolean(nameForm.errors.name)}
                            className="h-12 bg-card"
                        />
                        {nameForm.isDirty && (
                            <Button
                                type="submit"
                                disabled={nameForm.processing}
                                className="h-12 shrink-0"
                            >
                                {nameForm.processing ? t('Saving…') : t('Save')}
                            </Button>
                        )}
                    </div>
                    <InputError message={nameForm.errors.name} />
                </form>

                <PrivacySetting
                    visibility={visibility}
                    onChange={changeVisibility}
                    previewName={previewName}
                    disabled={savingVisibility}
                />

                {/* Investors only: admins get no investor notifications. */}
                {!isAdmin && <NotificationSettings {...notifications} />}

                <SettingsList>
                    <div className={cn(row, 'flex-wrap')}>
                        <RowLabel icon={Languages} label={t('Language')} />
                        <LanguageSwitch tone="light" className="ml-auto" />
                    </div>

                    <div className={row}>
                        <RowLabel icon={Mail} label={t('Email')} />
                        <span className="ml-auto min-w-0 truncate text-sm text-ink-500">
                            {user.email}
                        </span>
                    </div>

                    <Link
                        href={editSecurity()}
                        className={cn(row, 'hover:bg-ivory-50')}
                    >
                        <RowLabel
                            icon={KeyRound}
                            label={t('Password and security')}
                        />
                        <Chevron className="ml-auto" />
                    </Link>

                    {isAdmin && (
                        <Link
                            href={adminIndex()}
                            className={cn(row, 'hover:bg-ivory-50')}
                        >
                            <RowLabel
                                icon={ShieldCheck}
                                label={t('Admin panel')}
                            />
                            <Chevron className="ml-auto" />
                        </Link>
                    )}

                    <Collapsible>
                        <CollapsibleTrigger
                            className={cn(row, 'group hover:bg-ivory-50')}
                        >
                            <RowLabel
                                icon={ShieldQuestion}
                                label={t('Privacy policy')}
                            />
                            <Chevron className="ml-auto transition-transform group-data-[state=open]:rotate-90" />
                        </CollapsibleTrigger>
                        <CollapsibleContent className="grid gap-2 px-4 pb-4 text-sm leading-relaxed text-ink-700">
                            {/* Placeholder until REM supplies the legal text. */}
                            <p>
                                {t(
                                    'REM will publish the full privacy policy here once the legal text is ready.',
                                )}
                            </p>
                            <p>
                                {t(
                                    'In short: other investors only see your name if you choose to be visible, otherwise your anonymous alias. Your capital, plan, documents and financial data are never shown to other investors.',
                                )}
                            </p>
                        </CollapsibleContent>
                    </Collapsible>

                    <Link
                        href={logout()}
                        as="button"
                        onClick={() => router.flushAll()}
                        data-test="logout-button"
                        className={cn(row, 'hover:bg-ivory-50')}
                    >
                        <RowLabel icon={LogOut} label={t('Log out')} />
                        <Chevron className="ml-auto" />
                    </Link>
                </SettingsList>

                <BrainsterCredit className="py-2" />
            </div>
        </>
    );
}

ProfileShow.layout = {
    titleKey: 'My profile',
} satisfies PageLayoutProps;
