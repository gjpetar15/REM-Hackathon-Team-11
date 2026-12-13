import { cn } from '@/lib/utils';

/** Figma "Toggle" (task 18): an accessible on/off switch. */
export function SwitchButton({
    checked,
    onChange,
    disabled,
    label,
    id,
}: {
    checked: boolean;
    onChange: (checked: boolean) => void;
    disabled?: boolean;
    /** Accessible name when no visible <label> points at it. */
    label?: string;
    id?: string;
}) {
    return (
        <button
            id={id}
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            disabled={disabled}
            onClick={() => onChange(!checked)}
            className={cn(
                'relative inline-flex h-[26px] w-11 shrink-0 items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
                checked ? 'bg-emerald-600' : 'bg-line-strong',
            )}
        >
            <span
                aria-hidden
                className={cn(
                    'inline-block size-5 rounded-full bg-white shadow-sm transition-transform',
                    checked ? 'translate-x-[21px]' : 'translate-x-[3px]',
                )}
            />
        </button>
    );
}
