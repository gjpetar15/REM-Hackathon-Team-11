import { Link } from '@inertiajs/react';
import { Landmark } from 'lucide-react';
import LanguageSwitch from '@/components/language-switch';
import { BrainsterCredit } from '@/components/shell/brainster-credit';
import { useTranslation } from '@/lib/i18n';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

/**
 * REM INVEST auth screens (Figma 01 Login, 18.1 Accept invitation, password reset).
 * Mobile: navy hero with the brand, then an ivory sheet with the form.
 * Desktop: navy brand panel on the left, the form on the right.
 *
 * Pages pass an already translated title/description via setLayoutProps().
 */
export default function RemAuthLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { t } = useTranslation();

    return (
        <div className="min-h-svh bg-ivory-50 text-ink-900 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <aside className="relative isolate flex flex-col overflow-hidden bg-navy-900 px-5 pt-5 pb-16 text-white lg:min-h-svh lg:px-14 lg:py-12">
                {/* Depth for the hero until REM's own photography is added. */}
                <div
                    aria-hidden
                    className="absolute inset-0 -z-10 bg-[radial-gradient(120%_80%_at_85%_0%,var(--color-navy-600)_0%,transparent_60%),radial-gradient(90%_70%_at_0%_100%,var(--color-navy-700)_0%,transparent_65%)]"
                />
                <div
                    aria-hidden
                    className="absolute -right-28 -bottom-28 -z-10 size-80 rounded-full border border-champagne-500/20 lg:size-[30rem]"
                />

                <div className="flex justify-end">
                    <LanguageSwitch />
                </div>

                <Link
                    href={home()}
                    className="mx-auto mt-6 flex flex-col items-center gap-3 text-center lg:mx-0 lg:mt-auto lg:items-start lg:text-left"
                >
                    <span className="flex size-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                        <Landmark
                            className="size-7 text-champagne-500"
                            aria-hidden
                        />
                    </span>
                    <span className="font-display text-3xl font-semibold tracking-wide lg:text-4xl">
                        REM INVEST
                    </span>
                    <span className="text-[11px] font-semibold tracking-[0.2em] text-champagne-300 uppercase">
                        {t('Private investor portal')}
                    </span>
                </Link>

                <div className="hidden lg:mt-10 lg:mb-auto lg:block lg:max-w-sm">
                    <p className="font-display text-2xl leading-snug">
                        {t('Secure access for REM investors')}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-navy-100/80">
                        {t(
                            'Follow your capital, REM projects and returns in one place.',
                        )}
                    </p>
                </div>

                {/* Brainster Next logo + credit line, required by both briefs (task 06). */}
                <BrainsterCredit
                    tone="dark"
                    className="hidden items-start text-left lg:flex"
                />
            </aside>

            <main className="relative -mt-8 rounded-t-[28px] bg-ivory-50 px-6 pt-8 pb-8 lg:mt-0 lg:flex lg:items-center lg:justify-center lg:rounded-none lg:px-16 lg:py-12">
                <div className="mx-auto w-full max-w-md">
                    {title && (
                        <h1 className="font-display text-[28px] leading-tight font-semibold text-navy-900">
                            {title}
                        </h1>
                    )}
                    {description && (
                        <p className="mt-2 text-sm leading-relaxed text-ink-500">
                            {description}
                        </p>
                    )}

                    <div className={title || description ? 'mt-7' : undefined}>
                        {children}
                    </div>

                    <BrainsterCredit className="mt-10 lg:hidden" />
                </div>
            </main>
        </div>
    );
}
