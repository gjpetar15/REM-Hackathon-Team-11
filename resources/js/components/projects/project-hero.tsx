import { Link } from '@inertiajs/react';
import { Building2, ChevronLeft } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type Props = {
    name: string;
    coverUrl: string | null;
    galleryUrls: string[];
    /** e.g. "Active · In progress", "Completed · sold". */
    statusLabel: string;
    completed: boolean;
    backHref: string;
    className?: string;
};

/**
 * Hero image with the back button and the status label (Figma 06), plus
 * gallery thumbnails when the project has more photos.
 */
export function ProjectHero({
    name,
    coverUrl,
    galleryUrls,
    statusLabel,
    completed,
    backHref,
    className,
}: Props) {
    const { t } = useTranslation();
    const images = [coverUrl, ...galleryUrls].filter(
        (url): url is string => url !== null,
    );
    const [selected, setSelected] = useState(0);
    const [failed, setFailed] = useState<string[]>([]);
    const current = images[selected];
    const showImage = current !== undefined && !failed.includes(current);

    return (
        <div className={cn('grid gap-3', className)}>
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-ivory-200 md:aspect-[2/1]">
                {showImage ? (
                    <img
                        src={current}
                        alt={name}
                        className="size-full object-cover"
                        onError={() => setFailed((list) => [...list, current])}
                    />
                ) : (
                    <div
                        aria-hidden
                        className="flex size-full items-center justify-center bg-gradient-to-br from-ivory-100 to-ivory-200 text-champagne-700"
                    >
                        <Building2 className="size-14" />
                    </div>
                )}

                <Link
                    href={backHref}
                    aria-label={t('Back to projects')}
                    className="absolute top-3 left-3 flex size-11 items-center justify-center rounded-full bg-white/95 text-navy-900 shadow-sm transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:outline-none"
                >
                    <ChevronLeft aria-hidden className="size-5" />
                </Link>

                <span className="absolute bottom-3 left-3 inline-flex max-w-[90%] items-center gap-2 truncate rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-navy-900 shadow-sm">
                    <span
                        aria-hidden
                        className={cn(
                            'size-1.5 shrink-0 rounded-full',
                            completed ? 'bg-ink-400' : 'bg-emerald-600',
                        )}
                    />
                    {statusLabel}
                </span>
            </div>

            {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                    {images.map((url, index) => (
                        <button
                            key={url}
                            type="button"
                            onClick={() => setSelected(index)}
                            aria-label={t('Photo :number of :total', {
                                number: index + 1,
                                total: images.length,
                            })}
                            aria-pressed={index === selected}
                            className={cn(
                                'h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-colors focus-visible:ring-2 focus-visible:ring-champagne-500 focus-visible:outline-none',
                                index === selected
                                    ? 'border-navy-900'
                                    : 'border-transparent opacity-80 hover:opacity-100',
                            )}
                        >
                            <img
                                src={url}
                                alt=""
                                loading="lazy"
                                className="size-full object-cover"
                            />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
