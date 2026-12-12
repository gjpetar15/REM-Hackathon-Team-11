import { useTranslation } from '@/lib/i18n';
import type { PageLayoutProps } from '@/types';

type Props = Pick<PageLayoutProps, 'title' | 'titleKey'> & {
    /** First line above the title, e.g. "Welcome, Ana". */
    eyebrow?: string;
};

/** Page title the layouts render from the page's layout props. */
export function PageHeading({ title, titleKey, eyebrow }: Props) {
    const { t } = useTranslation();
    // The page's own titleKey wins over setLayoutProps() titles left over
    // from a previous page (e.g. the login screen's).
    const text = titleKey ? t(titleKey) : title;

    if (!text && !eyebrow) {
        return null;
    }

    return (
        <div className="mb-6 grid gap-1">
            {eyebrow && <p className="text-sm text-ink-500">{eyebrow}</p>}
            {text && (
                <h1 className="font-display text-2xl text-navy-900 md:text-3xl">
                    {text}
                </h1>
            )}
        </div>
    );
}
