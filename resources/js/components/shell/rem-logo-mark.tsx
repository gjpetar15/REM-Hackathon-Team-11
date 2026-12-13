import type { SVGProps } from 'react';
import { cn } from '@/lib/utils';

/**
 * REM's logo (RemLogo.png from REM, traced to a vector so it stays sharp at
 * any size and takes any colour). 232 × 100 units, drawn in currentColor.
 */
export const REM_LOGO_VIEWBOX = '0 0 232.07 100';
export const REM_LOGO_PATH =
    'M130.44 0L130.73 0L131.17 0.57L181.2 65.03L181.62 65.35L232 0L232.07 99.53L231.95 99.81L219.55 99.72L219.51 37.08L218.87 37.7L181.62 86.08L181.21 85.77L143.54 36.88L143.43 37.13L143.36 99.79L130.92 99.81L130.35 100L54.38 99.99L16.55 46.56L16.68 46.42L31.01 46.42L37.98 46.07L40.81 45.69L45.15 44.76L47.03 44.15L48.92 43.2L51.74 41.16L53.51 39.4L55.78 36L56.68 33.93L57.26 31.67L57.42 29.41L57.08 26.58L55.97 23.37L54.84 21.49L53.33 19.6L51.48 17.91L49.86 16.71L47.22 15.19L44.77 14.24L42.13 13.53L39.49 13.12L35.91 12.92L13.1 12.92L12.75 13.01L12.74 13.2L13.02 99.91L0 99.91L0.1 0.04L35.91 0.04L40.81 0.32L46.09 1.27L49.67 2.41L52.31 3.51L55.51 5.22L57.78 6.73L60.6 9.04L62.71 11.12L64.59 13.38L66.64 16.58L66.78 16.21L66.78 0.19L67.01 0.04ZM79.64 12.92L79.64 43.46L118.47 43.47L118.72 43.73L118.72 56.17L118.47 56.4L79.64 56.4L79.64 87.24L130.54 87.14L130.55 13.01ZM66.64 42.77L64.64 45.81L62.49 48.34L59.47 51.13L57.78 52.47L55.14 54.19L52.12 55.8L49.67 56.61L46.66 57.38L41.68 58.06L66.64 94.39L66.78 94.06L66.78 43.17Z';

type Props = Omit<SVGProps<SVGSVGElement>, 'children'> & {
    /** Accessible name; leave out when the logo sits next to visible text. */
    title?: string;
};

/**
 *   <RemLogoMark title="REM" className="h-10 text-ivory-50" />
 */
export function RemLogoMark({ title, className, ...props }: Props) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox={REM_LOGO_VIEWBOX}
            fill="currentColor"
            role={title ? 'img' : undefined}
            aria-label={title}
            aria-hidden={title ? undefined : true}
            focusable="false"
            className={cn('w-auto shrink-0', className)}
            {...props}
        >
            <path fillRule="evenodd" d={REM_LOGO_PATH} />
        </svg>
    );
}
