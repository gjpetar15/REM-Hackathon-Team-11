import { EyeOff, Users } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { User } from '@/types';

type Visibility = User['visibility'];

/** "Anonymous investor" / "Visible investor" chip (Figma "Мој профил"). */
export function VisibilityBadge({
    visibility,
    className,
}: {
    visibility: Visibility;
    className?: string;
}) {
    const { t } = useTranslation();
    const anonymous = visibility === 'anonymous';
    const Icon = anonymous ? EyeOff : Users;

    return (
        <span
            data-visibility={visibility}
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
                anonymous
                    ? 'bg-ivory-200 text-ink-700'
                    : 'bg-navy-100 text-navy-800',
                className,
            )}
        >
            <Icon aria-hidden className="size-3.5" />
            {anonymous ? t('Anonymous investor') : t('Visible investor')}
        </span>
    );
}
