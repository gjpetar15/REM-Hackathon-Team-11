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

/** Icon names an admin can store in categories.icon (task 15). */
const byName: Record<string, LucideIcon> = {
    building: Building2,
    house: House,
    home: House,
    key: KeyRound,
    wrench: Wrench,
    hammer: Hammer,
    'chart-line': ChartLine,
    'trending-up': TrendingUp,
    briefcase: BriefcaseBusiness,
    'hard-hat': HardHat,
    sofa: Sofa,
};

/** Fallback for the demo categories, which have no icon stored. */
const bySlug: Record<string, LucideIcon> = {
    'rental-resale': House,
    renovation: Wrench,
    equities: ChartLine,
    businesses: BriefcaseBusiness,
    construction: HardHat,
    'furnishing-rental': Sofa,
};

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
    const Icon =
        (icon ? byName[icon] : undefined) ??
        (slug ? bySlug[slug] : undefined) ??
        Building2;

    return <Icon aria-hidden className={cn('size-5', className)} />;
}
