import { Link } from '@inertiajs/react';
import { isNavItemActive } from '@/components/shell/navigation';
import type { ShellNavItem } from '@/components/shell/navigation';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

type Props = {
    items: ShellNavItem[];
    label: string;
};

/** Persistent bottom navigation below 768px (md). */
export function BottomNav({ items, label }: Props) {
    const { t } = useTranslation();
    const { currentUrl } = useCurrentUrl();

    return (
        <nav
            aria-label={label}
            className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
        >
            <ul
                className="grid"
                style={{
                    gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
                }}
            >
                {items.map((item) => {
                    const active = isNavItemActive(item, currentUrl);

                    return (
                        <li key={item.key}>
                            <Link
                                href={item.href}
                                prefetch
                                aria-current={active ? 'page' : undefined}
                                className={cn(
                                    'relative flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[0.6875rem] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset',
                                    active
                                        ? 'text-navy-900 before:absolute before:inset-x-4 before:top-0 before:h-0.5 before:rounded-full before:bg-champagne-500'
                                        : 'text-ink-500 hover:text-navy-900',
                                )}
                            >
                                <item.icon
                                    aria-hidden
                                    className={cn(
                                        'size-5',
                                        active && 'text-champagne-700',
                                    )}
                                />
                                <span className="max-w-full truncate">
                                    {t(item.labelKey)}
                                </span>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
