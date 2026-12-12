import { AlertTriangle, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

type Props = {
    title?: string;
    description?: string;
    /** Shows a "Try again" button, e.g. () => router.reload(). */
    onRetry?: () => void;
    className?: string;
};

/**
 * <ErrorState onRetry={() => router.reload({ only: ['projects'] })} />
 */
export function ErrorState({ title, description, onRetry, className }: Props) {
    const { t } = useTranslation();

    return (
        <div
            role="alert"
            className={cn(
                'flex flex-col items-center justify-center gap-3 rounded-lg border border-danger-600/30 bg-danger-100 px-6 py-10 text-center',
                className,
            )}
        >
            <AlertTriangle aria-hidden className="size-6 text-danger-600" />
            <h2 className="text-base font-semibold text-navy-900">
                {title ?? t('components.error.title')}
            </h2>
            <p className="max-w-md text-sm text-ink-700">
                {description ?? t('components.error.description')}
            </p>
            {onRetry && (
                <Button
                    variant="outline"
                    onClick={onRetry}
                    className="mt-2 min-h-11"
                >
                    <RotateCw aria-hidden />
                    {t('components.error.retry')}
                </Button>
            )}
        </div>
    );
}
