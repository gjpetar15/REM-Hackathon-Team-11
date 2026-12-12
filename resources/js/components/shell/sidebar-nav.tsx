import { Link } from '@inertiajs/react';
import { isNavItemActive } from '@/components/shell/navigation';
import type { ShellNavItem } from '@/components/shell/navigation';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

type Props = {
    items: ShellNavItem[];
    label: string;
    /** Small counts next to an item, by item key (e.g. pending requests). */
    badges?: Record<string, number | undefined>;
    /** Called after a link is clicked (closes the mobile sheet). */
    onNavigate?: () => void;
};

/** Vertical navigation on a navy background (desktop sidebar, admin sheet). */
export function SidebarNav({ items, label, badges = {}, onNavigate }: Props) {
    const { t } = useTranslation();
    const { currentUrl } = useCurrentUrl();

    return (
        <nav aria-label={label} className="grid gap-1 px-3">
            {items.map((item) => {
                const active = isNavItemActive(item, currentUrl);
                const badge = badges[item.key];

                return (
                    <Link
                        key={item.key}
                        href={item.href}
                        prefetch
                        onClick={onNavigate}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                            'relative flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:outline-none',
                            active
                                ? 'bg-navy-700 text-ivory-50 before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-champagne-500'
                                : 'text-navy-100 hover:bg-navy-800 hover:text-ivory-50',
                        )}
                    >
                        <item.icon aria-hidden className="size-4 shrink-0" />
                        <span className="truncate">{t(item.labelKey)}</span>
                        {badge !== undefined && badge > 0 && (
                            <span className="ml-auto rounded-full bg-champagne-500 px-2 py-0.5 text-xs font-semibold text-navy-900 tabular-nums">
                                {badge}
                                <span className="sr-only">
                                    {' '}
                                    (
                                    {t('shell.admin.pendingCount', {
                                        count: badge,
                                    })}
                                    )
                                </span>
                            </span>
                        )}
                    </Link>
                );
            })}
        </nav>
    );
}
