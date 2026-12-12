import { Info } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type Props = {
    /** Replaces the standard sentence; leave out to use it. */
    children?: ReactNode;
    className?: string;
};

/**
 * "Historical returns are not a guarantee of future results." Required
 * wherever historical or target returns are shown:
 *
 *   <StatTile label="..." value={formatPercent(27.2)} figureType="historical" />
 *   <Disclaimer />
 */
export function Disclaimer({ children, className }: Props) {
    const { t } = useTranslation();

    return (
        <p
            role="note"
            className={cn(
                'flex items-start gap-2 text-xs leading-5 text-ink-500',
                className,
            )}
        >
            <Info aria-hidden className="mt-0.5 size-3.5 shrink-0" />
            <span>
                {children ??
                    t(
                        'Historical returns are not a guarantee of future results.',
                    )}
            </span>
        </p>
    );
}
