import { EyeOff, Lock, ShieldCheck, User, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { User as UserType } from '@/types';

type Visibility = UserType['visibility'];

const options: {
    value: Visibility;
    icon: LucideIcon;
    title: string;
    hint: string;
}[] = [
    {
        value: 'anonymous',
        icon: EyeOff,
        title: 'I want to stay anonymous',
        hint: "Other investors can't see my name.",
    },
    {
        value: 'visible',
        icon: Users,
        title: 'I want to be visible',
        hint: 'Other investors can see my name.',
    },
];

type Props = {
    visibility: Visibility;
    onChange: (visibility: Visibility) => void;
    /** The name other investors see right now (alias or full name). */
    previewName: string;
    disabled?: boolean;
};

/**
 * "Profile privacy" radio cards and the "How other investors see me"
 * preview (Figma "Мој профил"). The preview follows the selection at once.
 */
export function PrivacySetting({
    visibility,
    onChange,
    previewName,
    disabled = false,
}: Props) {
    const { t } = useTranslation();

    return (
        <section aria-labelledby="privacy-heading" className="grid gap-3">
            <div className="grid gap-1">
                <h2
                    id="privacy-heading"
                    className="flex items-center gap-2 text-base font-semibold text-navy-900"
                >
                    <ShieldCheck aria-hidden className="size-5 text-ink-700" />
                    {t('Profile privacy')}
                </h2>
                <p className="text-sm text-ink-500">
                    {t(
                        'Choose whether other investors can see your name in the REM INVEST community.',
                    )}
                </p>
            </div>

            <div
                role="radiogroup"
                aria-labelledby="privacy-heading"
                className="grid gap-3"
            >
                {options.map((option) => {
                    const checked = visibility === option.value;

                    return (
                        <label
                            key={option.value}
                            className={cn(
                                'flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border bg-card p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                                checked
                                    ? 'border-navy-900 ring-1 ring-navy-900'
                                    : 'border-line hover:border-line-strong',
                                disabled && 'cursor-wait opacity-80',
                            )}
                        >
                            <option.icon
                                aria-hidden
                                className="size-5 shrink-0 text-ink-700"
                            />
                            <span className="grid min-w-0 flex-1 gap-0.5">
                                <span className="text-sm font-medium text-navy-900">
                                    {t(option.title)}
                                </span>
                                <span className="text-xs text-ink-500">
                                    {t(option.hint)}
                                </span>
                            </span>
                            <input
                                type="radio"
                                name="visibility"
                                value={option.value}
                                checked={checked}
                                disabled={disabled}
                                onChange={() => onChange(option.value)}
                                className="sr-only"
                            />
                            <span
                                aria-hidden
                                className={cn(
                                    'flex size-5 shrink-0 items-center justify-center rounded-full border-2',
                                    checked
                                        ? 'border-navy-900'
                                        : 'border-line-strong',
                                )}
                            >
                                {checked && (
                                    <span className="size-2.5 rounded-full bg-navy-900" />
                                )}
                            </span>
                        </label>
                    );
                })}
            </div>

            <div
                className="grid gap-3 rounded-2xl bg-navy-900 p-4 text-ivory-50"
                aria-live="polite"
            >
                <p className="text-[0.6875rem] font-semibold tracking-[0.14em] text-champagne-300 uppercase">
                    {t('How other investors see me')}
                </p>
                <p className="flex items-center gap-3">
                    <span
                        aria-hidden
                        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-navy-700"
                    >
                        <User className="size-4 text-champagne-300" />
                    </span>
                    <span
                        data-test="public-preview"
                        className="text-base font-semibold"
                    >
                        {previewName}
                    </span>
                </p>
                <p className="flex items-start gap-2 text-xs leading-relaxed text-navy-100">
                    <Lock
                        aria-hidden
                        className="mt-0.5 size-3.5 shrink-0 text-champagne-500"
                    />
                    {t(
                        'Your capital, personal documents and financial data stay private in both modes.',
                    )}
                </p>
            </div>
        </section>
    );
}
