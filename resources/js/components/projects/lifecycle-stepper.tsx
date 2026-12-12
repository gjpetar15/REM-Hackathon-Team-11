import { Check } from 'lucide-react';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { LIFECYCLE, stageStates } from './lifecycle';
import type { ProjectStage } from './lifecycle';

type Props = {
    stage: ProjectStage;
    completed: boolean;
    progressPct: number;
    className?: string;
};

/**
 * Where a property project is in the REM Group flow (Figma 06 "Project
 * phase"): done stages, the current one highlighted, the rest upcoming.
 */
export function LifecycleStepper({
    stage,
    completed,
    progressPct,
    className,
}: Props) {
    const { t } = useTranslation();
    const { formatPercent } = useFormat();
    const states = stageStates(stage, completed);

    return (
        <section
            aria-labelledby="lifecycle-heading"
            className={cn(
                'rounded-2xl border border-line bg-card p-5',
                className,
            )}
        >
            <h2 id="lifecycle-heading" className="font-semibold text-navy-900">
                {t('Project phase')}
            </h2>
            <p className="text-[13px] text-ink-500">
                {t('Project flow in REM Group')}
            </p>

            <ol className="mt-4">
                {LIFECYCLE.map((step, index) => {
                    const state = states[index];
                    const last = index === LIFECYCLE.length - 1;

                    return (
                        <li
                            key={step.stage}
                            aria-current={
                                state === 'current' ? 'step' : undefined
                            }
                            className="flex gap-3"
                        >
                            <div className="flex flex-col items-center">
                                <span
                                    className={cn(
                                        'flex size-6 shrink-0 items-center justify-center rounded-full border-2',
                                        state === 'done' &&
                                            'border-emerald-600 bg-emerald-600 text-white',
                                        state === 'current' &&
                                            'border-champagne-500 bg-champagne-100',
                                        state === 'upcoming' &&
                                            'border-line-strong bg-white',
                                    )}
                                >
                                    {state === 'done' && (
                                        <Check
                                            aria-hidden
                                            className="size-3.5"
                                        />
                                    )}
                                    {state === 'current' && (
                                        <span
                                            aria-hidden
                                            className="size-2 rounded-full bg-champagne-500"
                                        />
                                    )}
                                </span>
                                {!last && (
                                    <span
                                        aria-hidden
                                        className={cn(
                                            'min-h-6 w-0.5 flex-1',
                                            state === 'done'
                                                ? 'bg-emerald-600'
                                                : 'bg-line',
                                        )}
                                    />
                                )}
                            </div>

                            <div className={cn('pb-4', last && 'pb-0')}>
                                <p
                                    className={cn(
                                        'text-sm leading-6',
                                        state === 'current'
                                            ? 'font-semibold text-navy-900'
                                            : state === 'done'
                                              ? 'font-medium text-ink-900'
                                              : 'text-ink-500',
                                    )}
                                >
                                    {t(step.name)}
                                </p>
                                <p className="text-xs text-ink-500">
                                    {step.companies.join(' · ')}
                                    {state === 'done' && (
                                        <span className="text-emerald-700">
                                            {' · '}
                                            {t('Done')}
                                        </span>
                                    )}
                                    {state === 'current' && (
                                        <span className="font-medium text-champagne-700">
                                            {' · '}
                                            {t('In progress')} ·{' '}
                                            {formatPercent(progressPct, {
                                                decimals: 0,
                                                signed: false,
                                            })}
                                        </span>
                                    )}
                                </p>
                            </div>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}
