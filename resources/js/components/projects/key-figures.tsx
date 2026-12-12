import type { ReactNode } from 'react';
import { FigureLabel } from '@/components/shared/figure-label';
import { ProgressBar } from '@/components/shared/progress-bar';
import { useFormat } from '@/hooks/use-format';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { ProjectDetail } from './detail-types';

/**
 * Invested amount, target value, returns and progress (Figma 06 "Key
 * figures"). The card carries the project's figure type; each return also
 * says whether it is a target or the realised result.
 */
export function KeyFigures({
    project,
    className,
}: {
    project: ProjectDetail;
    className?: string;
}) {
    const { t } = useTranslation();
    const { formatEUR, formatPercent, formatDate } = useFormat();
    const completed = project.status === 'completed';

    return (
        <section
            aria-labelledby="key-figures-heading"
            className={cn(
                'grid gap-4 rounded-2xl border border-line bg-card p-5',
                className,
            )}
        >
            <div className="flex items-center justify-between gap-3">
                <h2
                    id="key-figures-heading"
                    className="font-semibold text-navy-900"
                >
                    {t('Key figures')}
                </h2>
                <FigureLabel type={project.figure_type} />
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
                <Figure label={t('Invested amount')}>
                    {formatEUR(project.invested_amount_eur)}
                </Figure>
                <Figure label={t('Target value')}>
                    {formatEUR(project.target_value_eur)}
                </Figure>

                {completed ? (
                    <>
                        <Figure
                            label={t('Realized return')}
                            type="actual"
                            positive
                        >
                            {formatPercent(project.realized_return_pct)}
                        </Figure>
                        <Figure label={t('Target return')} type="target">
                            {formatPercent(project.target_return_pct)}
                        </Figure>
                    </>
                ) : (
                    <>
                        <Figure
                            label={t('Target return')}
                            type="target"
                            positive
                        >
                            {formatPercent(project.target_return_pct)}
                        </Figure>
                        <Figure label={t('Progress')}>
                            {formatPercent(project.progress_pct, {
                                decimals: 0,
                                signed: false,
                            })}
                        </Figure>
                    </>
                )}
            </dl>

            {completed ? (
                <ProgressBar
                    value={project.progress_pct}
                    label={t('Progress')}
                    tone="positive"
                />
            ) : (
                // The percentage is already shown above; the bar only adds the visual.
                <ProgressBar value={project.progress_pct} showValue={false} />
            )}

            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-xs text-ink-500">
                <span>
                    {t('Start')}: {formatDate(project.started_on, 'short')}
                </span>
                {completed && (
                    <span>
                        {t('Completed on')}:{' '}
                        {formatDate(project.completed_on, 'short')}
                    </span>
                )}
            </div>
        </section>
    );
}

function Figure({
    label,
    type,
    positive = false,
    children,
}: {
    label: string;
    type?: 'target' | 'actual';
    positive?: boolean;
    children: ReactNode;
}) {
    return (
        <div className="grid content-start gap-1">
            <dt className="flex flex-wrap items-center gap-1.5 text-xs text-ink-500">
                {label}
                {type && (
                    <FigureLabel
                        type={type}
                        className="px-1.5 py-0 text-[0.625rem]"
                    />
                )}
            </dt>
            <dd
                className={cn(
                    'text-xl font-semibold tabular-nums',
                    positive ? 'text-emerald-700' : 'text-navy-900',
                )}
            >
                {children}
            </dd>
        </div>
    );
}
