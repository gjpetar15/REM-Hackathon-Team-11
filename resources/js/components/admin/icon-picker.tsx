import { CategoryIcon } from '@/components/shared/category-icon';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export type IconOption = { value: string; label: string };

/**
 * Pick a category icon from tiles instead of typing its name. Radio buttons
 * underneath: arrow keys move between icons, screen readers hear each name.
 */
export function IconPicker({
    name,
    options,
    value,
    onChange,
    error,
    className,
}: {
    name: string;
    /** From the server (App\Enums\CategoryIcon::options()), labels in English. */
    options: IconOption[];
    value: string;
    onChange: (value: string) => void;
    error?: string;
    className?: string;
}) {
    const { t } = useTranslation();

    return (
        <fieldset className={cn('grid gap-1.5', className)}>
            <legend className="text-sm leading-none font-medium">
                {t('Icon')}
            </legend>
            <p className="mt-1.5 text-xs text-ink-500">
                {t('Shown next to the category name everywhere in the portal.')}
            </p>
            <div className="mt-1 grid grid-cols-5 gap-2 lg:grid-cols-10">
                {options.map((option) => (
                    <label
                        key={option.value}
                        className={cn(
                            'flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 text-center transition-colors',
                            'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                            value === option.value
                                ? 'border-navy-900 bg-navy-900 text-ivory-50'
                                : 'border-line bg-card text-ink-700 hover:border-line-strong hover:bg-ivory-50',
                        )}
                    >
                        <input
                            type="radio"
                            name={name}
                            value={option.value}
                            checked={value === option.value}
                            onChange={() => onChange(option.value)}
                            className="sr-only"
                        />
                        <CategoryIcon
                            icon={option.value}
                            className={cn(
                                'size-5',
                                value === option.value
                                    ? 'text-champagne-300'
                                    : 'text-champagne-700',
                            )}
                        />
                        <span className="text-[0.6875rem] leading-tight">
                            {t(option.label)}
                        </span>
                    </label>
                ))}
            </div>
            {error && (
                <p className="text-sm text-danger-600" role="alert">
                    {error}
                </p>
            )}
        </fieldset>
    );
}
