import { Link } from '@inertiajs/react';
import LanguageSwitch from '@/components/language-switch';
import { BrainsterCredit } from '@/components/shell/brainster-credit';
import { RemLogoMark } from '@/components/shell/rem-logo-mark';
import { ShellMain } from '@/components/shell/shell-main';
import { useTranslation } from '@/lib/i18n';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

/**
 * REM INVEST auth screens (Figma 01 Login, 18.1 Accept invitation, password reset).
 * Mobile: navy hero with the brand, then an ivory sheet with the form.
 * Desktop: navy brand panel on the left, the form on the right.
 *
 * Pages pass an already translated title/description via setLayoutProps().
 * The brand fades in once; each screen's form rises in when it opens.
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
                    className="mx-auto mt-6 flex flex-col items-center gap-4 rounded-md text-center focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:outline-none motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in-0 motion-safe:zoom-in-95 lg:mx-0 lg:mt-auto lg:items-start lg:text-left"
                >
                    <RemLogoMark
                        title="REM INVEST"
                        className="h-12 text-ivory-50 lg:h-16"
                    />
                    <span
                        aria-hidden
                        className="h-px w-10 bg-champagne-500/70"
                    />
                    <span className="text-[11px] font-semibold tracking-[0.2em] text-champagne-300 uppercase">
                        {t('Private investor portal')}
                    </span>
                </Link>

                <div className="hidden motion-safe:animate-in motion-safe:delay-150 motion-safe:duration-700 motion-safe:fade-in-0 motion-safe:fill-mode-both motion-safe:slide-in-from-bottom-2 lg:mt-10 lg:mb-auto lg:block lg:max-w-sm">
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

            <ShellMain className="relative -mt-8 rounded-t-[28px] bg-ivory-50 px-6 pt-8 pb-8 lg:mt-0 lg:flex lg:items-center lg:justify-center lg:rounded-none lg:px-16 lg:py-12">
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
            </ShellMain>
        </div>
    );
}
