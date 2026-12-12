import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ChevronRight,
    Languages,
    LogOut,
    ShieldCheck,
    UserCog,
    KeyRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { BrainsterCredit } from '@/components/shell/brainster-credit';
import LanguageSwitch from '@/components/language-switch';
import { useInitials } from '@/hooks/use-initials';
import { useTranslation } from '@/lib/i18n';
import { logout } from '@/routes';
import { index as adminIndex } from '@/routes/admin';
import { edit as editProfile } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import type { PageLayoutProps } from '@/types';

function Row({
    icon: Icon,
    title,
    hint,
    children,
}: {
    icon: LucideIcon;
    title: string;
    hint: string;
    children?: ReactNode;
}) {
    return (
        <>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-ivory-100 text-champagne-700">
                <Icon aria-hidden className="size-5" />
            </span>
            <span className="grid min-w-0 gap-0.5">
                <span className="font-medium text-navy-900">{title}</span>
                <span className="text-xs text-ink-500">{hint}</span>
            </span>
            {children}
        </>
    );
}

const rowClass =
    'flex min-h-16 items-center gap-3 px-4 py-3 transition-colors hover:bg-ivory-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset';

// Investor navigation → Profile (task 06). The profile feature extends it
// (visibility, documents...); the credit line must stay (both briefs).
export default function ProfileShow() {
    const { auth } = usePage().props;
    const { t } = useTranslation();
    const getInitials = useInitials();
    const isAdmin =
        auth.user.role === 'admin' && auth.user.account_status === 'approved';

    return (
        <>
            <Head title={t('Profile')} />

            <div className="grid max-w-2xl gap-6">
                <section className="flex items-center gap-4 rounded-lg border border-line bg-card p-4">
                    <span
                        aria-hidden
                        className="flex size-14 shrink-0 items-center justify-center rounded-full bg-navy-900 text-lg font-semibold text-champagne-300"
                    >
                        {getInitials(auth.user.name)}
                    </span>
                    <div className="grid min-w-0 gap-0.5">
                        <h2 className="truncate text-lg font-semibold text-navy-900">
                            {auth.user.name}
                        </h2>
                        <p className="truncate text-sm text-ink-500">
                            {auth.user.email}
                        </p>
                    </div>
                </section>

                <section className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-card">
                    <div className="flex min-h-16 flex-wrap items-center gap-3 px-4 py-3">
                        <Row
                            icon={Languages}
                            title={t('Language')}
                            hint={t(
                                'Language of the portal and of the emails we send you',
                            )}
                        />
                        <LanguageSwitch tone="light" className="ml-auto" />
                    </div>

                    <Link href={editProfile()} className={rowClass}>
                        <Row
                            icon={UserCog}
                            title={t('Account settings')}
                            hint={t('Name, email and visibility')}
                        >
                            <ChevronRight
                                aria-hidden
                                className="ml-auto size-4 shrink-0 text-ink-400"
                            />
                        </Row>
                    </Link>

                    <Link href={editSecurity()} className={rowClass}>
                        <Row
                            icon={KeyRound}
                            title={t('Security')}
                            hint={t('Password and two-factor authentication')}
                        >
                            <ChevronRight
                                aria-hidden
                                className="ml-auto size-4 shrink-0 text-ink-400"
                            />
                        </Row>
                    </Link>

                    {isAdmin && (
                        <Link href={adminIndex()} className={rowClass}>
                            <Row
                                icon={ShieldCheck}
                                title={t('Admin panel')}
                                hint={t('Access requests, users and content')}
                            >
                                <ChevronRight
                                    aria-hidden
                                    className="ml-auto size-4 shrink-0 text-ink-400"
                                />
                            </Row>
                        </Link>
                    )}

                    <Link
                        href={logout()}
                        as="button"
                        onClick={() => router.flushAll()}
                        data-test="logout-button"
                        className={`${rowClass} w-full text-left`}
                    >
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-danger-100 text-danger-600">
                            <LogOut aria-hidden className="size-5" />
                        </span>
                        <span className="font-medium text-danger-600">
                            {t('Log out')}
                        </span>
                    </Link>
                </section>

                <BrainsterCredit className="py-4" />
            </div>
        </>
    );
}

ProfileShow.layout = {
    titleKey: 'Profile',
} satisfies PageLayoutProps;
