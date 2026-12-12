import { useState } from 'react';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useFormat } from '@/hooks/use-format';
import { parseCapital } from '@/lib/allocation';
import { useTranslation } from '@/lib/i18n';

type Props = {
    value: number | null;
    onChange: (value: number | null) => void;
    error?: string;
    disabled?: boolean;
};

/**
 * Total capital in whole euros. Numeric keyboard on phones; shows
 * "200.000" (MK) or "200,000" (EN) when not being edited.
 */
export function CapitalInput({ value, onChange, error, disabled }: Props) {
    const { t } = useTranslation();
    const { formatNumber } = useFormat();
    const [editing, setEditing] = useState(false);

    const shown =
        value === null ? '' : editing ? String(value) : formatNumber(value);

    return (
        <div className="grid gap-2 rounded-2xl border border-line bg-card p-4 md:p-5">
            <Label
                htmlFor="total_capital_eur"
                className="text-[13px] font-medium text-ink-700"
            >
                {t('Total capital (€)')}
            </Label>
            <div className="relative">
                <Input
                    id="total_capital_eur"
                    name="total_capital_eur"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="200.000"
                    value={shown}
                    disabled={disabled}
                    onFocus={() => setEditing(true)}
                    onBlur={() => setEditing(false)}
                    onChange={(event) =>
                        onChange(parseCapital(event.target.value))
                    }
                    aria-invalid={error ? true : undefined}
                    aria-describedby="total_capital_eur-hint"
                    className="h-12 rounded-xl border-line bg-white pr-10 text-lg font-semibold text-navy-900 tabular-nums md:text-lg"
                />
                <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-base text-ink-400"
                >
                    €
                </span>
            </div>
            <p id="total_capital_eur-hint" className="text-xs text-ink-500">
                {t('The amount you plan to invest. No funds are transferred.')}
            </p>
            <InputError message={error} />
        </div>
    );
}
