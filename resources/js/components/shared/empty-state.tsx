import { Inbox } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type Props = {
    icon?: LucideIcon;
    /** Defaults to "Nothing here yet". */
    title?: string;
    description?: string;
    /** A button or link, e.g. <Button asChild><Link href={...}>...</Link></Button>. */
    action?: ReactNode;
    className?: string;
};

/**
 * <EmptyState title={t('No investments yet')} action={<Button>...</Button>} />
 */
export function EmptyState({
    icon: Icon = Inbox,
    title,
    description,
    action,
    className,
}: Props) {
    const { t } = useTranslation();

    return (
        <div
            className={cn(
                'flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-line-strong bg-card px-6 py-12 text-center',
                className,
            )}
        >
            <span className="flex size-12 items-center justify-center rounded-full bg-ivory-100 text-champagne-700">
                <Icon aria-hidden className="size-6" />
            </span>
            <h2 className="text-base font-semibold text-navy-900">
                {title ?? t('Nothing here yet')}
            </h2>
            <p className="max-w-md text-sm text-ink-500">
                {description ??
                    t('As soon as there is data, it will show up here.')}
            </p>
            {action && <div className="mt-2">{action}</div>}
        </div>
    );
}
