import { useTranslation } from '@/hooks/use-translation';
import type { PageLayoutProps } from '@/types';

type Props = Pick<PageLayoutProps, 'title' | 'titleKey'> & {
    /** First line above the title, e.g. "Welcome, Ana". */
    eyebrow?: string;
};

/** Page title the layouts render from the page's layout props. */
export function PageHeading({ title, titleKey, eyebrow }: Props) {
    const { t } = useTranslation();
    const text = title ?? (titleKey ? t(titleKey) : undefined);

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
