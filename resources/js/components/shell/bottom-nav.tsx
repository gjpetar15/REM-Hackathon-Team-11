import { Link } from '@inertiajs/react';
import { isNavItemActive } from '@/components/shell/navigation';
import type { ShellNavItem } from '@/components/shell/navigation';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useTranslation } from '@/lib/i18n';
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
                className="grid gap-0.5 px-1 py-1.5"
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
                                    'flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-0.5 text-[0.65rem] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                    active
                                        ? 'bg-ivory-200 text-navy-900'
                                        : 'text-ink-500 hover:text-navy-900',
                                )}
                            >
                                <item.icon aria-hidden className="size-5" />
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
