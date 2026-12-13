import {
    BriefcaseBusiness,
    Building2,
    ChartLine,
    Hammer,
    HardHat,
    House,
    KeyRound,
    Sofa,
    TrendingUp,
    Wrench,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/** The icons an admin picks from (App\Enums\CategoryIcon has the same names). */
const byName: Record<string, LucideIcon> = {
    building: Building2,
    house: House,
    key: KeyRound,
    wrench: Wrench,
    hammer: Hammer,
    'chart-line': ChartLine,
    'trending-up': TrendingUp,
    briefcase: BriefcaseBusiness,
    'hard-hat': HardHat,
    sofa: Sofa,
};

/** Older names that may still be stored. */
const aliases: Record<string, string> = { home: 'house' };

/** The seeded categories have no icon stored: theirs follows the slug. */
const bySlug: Record<string, string> = {
    'rental-resale': 'house',
    renovation: 'wrench',
    equities: 'chart-line',
    businesses: 'briefcase',
    construction: 'hard-hat',
    'furnishing-rental': 'sofa',
};

/**
 * The name of the icon a category shows: its own, else the one for its
 * slug, else the building. The admin form preselects it.
 */
export function categoryIconName(icon?: string | null, slug?: string): string {
    // Own-property checks: a stored "constructor" must not match Object's.
    const own = icon && Object.hasOwn(aliases, icon) ? aliases[icon] : icon;

    if (own && Object.hasOwn(byName, own)) {
        return own;
    }

    return slug && Object.hasOwn(bySlug, slug) ? bySlug[slug] : 'building';
}

/**
 * <CategoryIcon icon={category.icon} slug={category.slug} />
 */
export function CategoryIcon({
    icon,
    slug,
    className,
}: {
    icon?: string | null;
    slug?: string;
    className?: string;
}) {
    const Icon = byName[categoryIconName(icon, slug)];

    return <Icon aria-hidden className={cn('size-5', className)} />;
}
