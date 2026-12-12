import { Link } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Props = {
    id: string;
    title: string;
    /** Extra content next to the title, e.g. a FigureLabel. */
    titleAside?: ReactNode;
    link?: { label: string; href: NonNullable<InertiaLinkProps['href']> };
    /** Without a card frame (e.g. a row of project cards). */
    bare?: boolean;
    className?: string;
    children: ReactNode;
};

/** A dashboard section: title, optional "see all" link, content (Figma). */
export function SectionCard({
    id,
    title,
    titleAside,
    link,
    bare = false,
    className,
    children,
}: Props) {
    return (
        <section
            aria-labelledby={id}
            className={cn(
                !bare && 'rounded-2xl border border-line bg-card p-5 md:p-6',
                className,
            )}
        >
            <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                    <h2
                        id={id}
                        className="text-base font-semibold whitespace-nowrap text-navy-900"
                    >
                        {title}
                    </h2>
                    {titleAside}
                </div>
                {link && (
                    <Link
                        href={link.href}
                        className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-md text-sm font-medium text-champagne-700 hover:text-navy-900 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                        {link.label}
                        <ArrowRight aria-hidden className="size-4" />
                    </Link>
                )}
            </div>
            {children}
        </section>
    );
}
