import { Check } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export type GuideStep = 1 | 2 | 3;

/** Figma "Stepper" (task 18): category → projects → review. */
export function AllocationStepper({ step }: { step: GuideStep }) {
    const { t } = useTranslation();
    const labels = [t('Category'), t('Projects'), t('Review')];

    return (
        <ol
            className="grid grid-cols-3 gap-2"
            aria-label={t('Step :step of 3', { step })}
        >
            {labels.map((label, index) => {
                const number = (index + 1) as GuideStep;
                const state =
                    number < step
                        ? 'done'
                        : number === step
                          ? 'current'
                          : 'next';

                return (
                    <li
                        key={label}
                        aria-current={state === 'current' ? 'step' : undefined}
                        className="flex flex-col items-center gap-1.5 text-center"
                    >
                        <span className="flex w-full items-center">
                            <span
                                className={cn(
                                    'h-0.5 flex-1',
                                    index === 0
                                        ? 'bg-transparent'
                                        : number <= step
                                          ? 'bg-emerald-600'
                                          : 'bg-line',
                                )}
                            />
                            <span
                                className={cn(
                                    'flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                                    state === 'done' &&
                                        'bg-emerald-600 text-white',
                                    state === 'current' &&
                                        'bg-navy-900 text-white',
                                    state === 'next' &&
                                        'border border-line-strong bg-card text-ink-500',
                                )}
                            >
                                {state === 'done' ? (
                                    <Check aria-hidden className="size-3.5" />
                                ) : (
                                    number
                                )}
                            </span>
                            <span
                                className={cn(
                                    'h-0.5 flex-1',
                                    index === 2
                                        ? 'bg-transparent'
                                        : number < step
                                          ? 'bg-emerald-600'
                                          : 'bg-line',
                                )}
                            />
                        </span>
                        <span
                            className={cn(
                                'text-xs font-medium',
                                state === 'done' && 'text-emerald-700',
                                state === 'current' && 'text-navy-900',
                                state === 'next' && 'text-ink-500',
                            )}
                        >
                            {label}
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}
