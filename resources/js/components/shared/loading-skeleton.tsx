import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

type Props = {
    /** 'tiles': a row of stat tiles, 'list': table rows, 'card': one block. */
    variant?: 'tiles' | 'list' | 'card';
    /** How many tiles or rows (default 3). */
    count?: number;
    className?: string;
};

/**
 * Placeholder while data loads, e.g. as the fallback of Inertia's <Deferred>:
 *
 *   <Deferred data="projects" fallback={<LoadingSkeleton variant="list" />}>
 *       ...
 *   </Deferred>
 */
export function LoadingSkeleton({
    variant = 'card',
    count = 3,
    className,
}: Props) {
    const { t } = useTranslation();
    const items = Array.from({ length: count }, (_, index) => index);

    return (
        <div
            aria-busy="true"
            aria-live="polite"
            className={cn(
                variant === 'tiles' &&
                    'grid gap-4 sm:grid-cols-2 lg:grid-cols-3',
                variant === 'list' && 'grid gap-2',
                className,
            )}
        >
            <span className="sr-only">{t('components.loading')}</span>

            {variant === 'card' && (
                <div className="grid gap-3 rounded-lg border border-line bg-card p-4">
                    <Skeleton className="h-5 w-1/3 bg-ivory-200" />
                    <Skeleton className="h-4 w-full bg-ivory-200" />
                    <Skeleton className="h-4 w-2/3 bg-ivory-200" />
                </div>
            )}

            {variant === 'tiles' &&
                items.map((item) => (
                    <div
                        key={item}
                        className="grid gap-3 rounded-lg border border-line bg-card p-4"
                    >
                        <Skeleton className="h-4 w-1/2 bg-ivory-200" />
                        <Skeleton className="h-7 w-2/3 bg-ivory-200" />
                    </div>
                ))}

            {variant === 'list' &&
                items.map((item) => (
                    <Skeleton key={item} className="h-12 w-full bg-ivory-200" />
                ))}
        </div>
    );
}
