import {
    Briefcase,
    Hammer,
    Home,
    Sofa,
    Tag,
    TrendingUp,
    Triangle,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/** Icons per category slug (Figma), with a neutral fallback for new ones. */
const icons: Record<string, LucideIcon> = {
    'rental-resale': Home,
    renovation: Hammer,
    construction: Triangle,
    'furnishing-rental': Sofa,
    equities: TrendingUp,
    businesses: Briefcase,
};

export function categoryIcon(slug: string): LucideIcon {
    return icons[slug] ?? Tag;
}

/**
 * Segment colours of the allocation bar, in order (Figma: navy, gold, green,
 * light gold). Design tokens only; the chart-* tokens map onto the REM palette.
 */
const segmentColours = [
    'bg-navy-900',
    'bg-champagne-500',
    'bg-chart-1',
    'bg-champagne-300',
    'bg-navy-600',
    'bg-ink-400',
];

export function segmentColour(index: number): string {
    return segmentColours[index % segmentColours.length];
}
