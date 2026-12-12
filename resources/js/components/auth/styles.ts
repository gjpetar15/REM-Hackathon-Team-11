/**
 * Shared look of the auth screens (Figma 01 / 01a / 01b): tall white inputs
 * with a warm border, pill-shaped navy buttons. Explicit REM colours, so the
 * screens stay on-brand even when the OS is in dark mode.
 */
export const authLabelClass = 'text-[13px] font-medium text-ink-700';

export const authInputClass =
    'h-12 rounded-xl border-line bg-white px-4 text-base text-ink-900 shadow-none placeholder:text-ink-400 focus-visible:border-champagne-500 focus-visible:ring-champagne-500/25 md:text-base dark:bg-white';

export const authPrimaryButtonClass =
    'h-12 w-full rounded-full bg-navy-900 text-base font-semibold text-white hover:bg-navy-800 focus-visible:ring-champagne-500/40';

export const authSecondaryButtonClass =
    'h-12 w-full rounded-full border border-line-strong bg-white text-base font-semibold text-navy-900 hover:bg-ivory-100';

export const authLinkClass =
    'font-medium text-champagne-700 no-underline hover:text-navy-900';
