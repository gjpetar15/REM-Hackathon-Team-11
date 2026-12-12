import { useTranslation } from '@/hooks/use-translation';

export const MAIN_CONTENT_ID = 'main-content';

/** First focusable element: jumps keyboard users past the navigation. */
export function SkipLink() {
    const { t } = useTranslation();

    return (
        <a
            href={`#${MAIN_CONTENT_ID}`}
            className="sr-only z-50 rounded-md bg-navy-900 px-4 py-3 text-sm font-medium text-ivory-50 focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:ring-2 focus:ring-champagne-500 focus:outline-none"
        >
            {t('shell.skipToContent')}
        </a>
    );
}
