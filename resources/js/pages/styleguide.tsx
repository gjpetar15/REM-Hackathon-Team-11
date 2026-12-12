import { Head, router } from '@inertiajs/react';
import { Building2, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';
import { Disclaimer } from '@/components/shared/disclaimer';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { FigureLabel } from '@/components/shared/figure-label';
import type { FigureType } from '@/components/shared/figure-label';
import { LoadingSkeleton } from '@/components/shared/loading-skeleton';
import { ProgressBar } from '@/components/shared/progress-bar';
import { StatTile } from '@/components/shared/stat-tile';
import { useFormat } from '@/hooks/use-format';
import { formatDate, formatEUR, formatPercent } from '@/lib/format';
import type { PageLayoutProps } from '@/types';

/*
 * Living catalogue of the shared components (task 06), at /styleguide
 * (not registered in production). Every example below is the code to copy.
 * Switch MK / EN in the header to see the translated labels and formats.
 */

function Example({
    title,
    code,
    children,
}: {
    title: string;
    code: string;
    children: ReactNode;
}) {
    return (
        <section className="grid gap-3 rounded-lg border border-line bg-card p-4 md:p-6">
            <h2 className="text-base font-semibold text-navy-900">{title}</h2>
            <div className="grid gap-4">{children}</div>
            <pre className="overflow-x-auto rounded-md bg-navy-900 p-3 text-xs leading-5 text-navy-100">
                <code>{code.trim()}</code>
            </pre>
        </section>
    );
}

const figureTypes: FigureType[] = [
    'actual',
    'historical',
    'target',
    'simulated',
];

export default function Styleguide() {
    const { formatEUR: eur, formatPercent: pct, locale } = useFormat();

    return (
        <>
            <Head title="Styleguide" />

            <div className="grid gap-6">
                <p className="text-sm text-ink-500">
                    Shared components for feature pages. Colours come only from
                    the design tokens in <code>resources/css/app.css</code>.
                    Current language: <strong>{locale.toUpperCase()}</strong>.
                </p>

                <Example
                    title="FigureLabel"
                    code={`
import { FigureLabel } from '@/components/shared/figure-label';

<span>{formatPercent(category.historical_return_pct)}</span>
<FigureLabel type={category.return_figure_type} />   // 'actual' | 'historical' | 'target' | 'simulated'
`}
                >
                    <div className="flex flex-wrap items-center gap-2">
                        {figureTypes.map((type) => (
                            <FigureLabel key={type} type={type} />
                        ))}
                    </div>
                </Example>

                <Example
                    title="Disclaimer"
                    code={`
import { Disclaimer } from '@/components/shared/disclaimer';

<Disclaimer />   // under every historical or target return
`}
                >
                    <Disclaimer />
                </Example>

                <Example
                    title="StatTile"
                    code={`
import { StatTile } from '@/components/shared/stat-tile';
const { formatEUR, formatPercent } = useFormat();

<StatTile label="Invested capital" value={formatEUR(200000)} figureType="actual" icon={Wallet} />
<StatTile
    label="Historical return"
    value={formatPercent(27.2)}
    figureType="historical"
    change={{ value: formatPercent(4.1), positive: true }}
/>
`}
                >
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <StatTile
                            label="Invested capital"
                            value={eur(200000)}
                            figureType="actual"
                            icon={Wallet}
                        />
                        <StatTile
                            label="Historical return"
                            value={pct(27.2)}
                            figureType="historical"
                            change={{ value: pct(4.1), positive: true }}
                        />
                        <StatTile
                            label="Projects"
                            value="12"
                            figureType="simulated"
                            icon={Building2}
                            change={{ value: pct(-1.5), positive: false }}
                        />
                    </div>
                    <Disclaimer />
                </Example>

                <Example
                    title="ProgressBar"
                    code={`
import { ProgressBar } from '@/components/shared/progress-bar';

<ProgressBar value={project.progress_pct} label="Construction" />
<ProgressBar value={72} label="Realised return vs target" tone="positive" />
`}
                >
                    <ProgressBar value={45} label="Construction" />
                    <ProgressBar
                        value={72}
                        label="Realised return vs target"
                        tone="positive"
                    />
                </Example>

                <Example
                    title="EmptyState"
                    code={`
import { EmptyState } from '@/components/shared/empty-state';

<EmptyState />                                  // default text
<EmptyState title="No projects yet" description="..." action={<Button>...</Button>} />
`}
                >
                    <EmptyState />
                </Example>

                <Example
                    title="LoadingSkeleton"
                    code={`
import { LoadingSkeleton } from '@/components/shared/loading-skeleton';

<Deferred data="projects" fallback={<LoadingSkeleton variant="list" />}>...</Deferred>
<LoadingSkeleton variant="tiles" count={3} />
`}
                >
                    <LoadingSkeleton variant="tiles" count={3} />
                    <LoadingSkeleton variant="list" count={2} />
                </Example>

                <Example
                    title="ErrorState"
                    code={`
import { ErrorState } from '@/components/shared/error-state';

<ErrorState onRetry={() => router.reload()} />
`}
                >
                    <ErrorState onRetry={() => router.reload()} />
                </Example>

                <Example
                    title="Formatting"
                    code={`
// In components (current language):
const { formatEUR, formatPercent, formatDate } = useFormat();
formatEUR(plan.total_capital_eur);

// Anywhere else, with an explicit language:
import { formatEUR, formatPercent, formatDate } from '@/lib/format';
formatEUR(200000, 'mk');   // "200.000 €"
`}
                >
                    <table className="w-full text-left text-sm">
                        <thead className="text-ink-500">
                            <tr>
                                <th className="py-1 pr-4 font-medium">Call</th>
                                <th className="py-1 pr-4 font-medium">MK</th>
                                <th className="py-1 font-medium">EN</th>
                            </tr>
                        </thead>
                        <tbody className="text-navy-900 tabular-nums">
                            <tr>
                                <td className="py-1 pr-4 font-mono text-xs">
                                    formatEUR(200000)
                                </td>
                                <td className="py-1 pr-4">
                                    {formatEUR(200000, 'mk')}
                                </td>
                                <td className="py-1">
                                    {formatEUR(200000, 'en')}
                                </td>
                            </tr>
                            <tr>
                                <td className="py-1 pr-4 font-mono text-xs">
                                    formatPercent(27.2)
                                </td>
                                <td className="py-1 pr-4">
                                    {formatPercent(27.2, 'mk')}
                                </td>
                                <td className="py-1">
                                    {formatPercent(27.2, 'en')}
                                </td>
                            </tr>
                            <tr>
                                <td className="py-1 pr-4 font-mono text-xs">
                                    formatDate('2026-12-12')
                                </td>
                                <td className="py-1 pr-4">
                                    {formatDate('2026-12-12', 'mk')}
                                </td>
                                <td className="py-1">
                                    {formatDate('2026-12-12', 'en')}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </Example>
            </div>
        </>
    );
}

Styleguide.layout = {
    title: 'Styleguide',
} satisfies PageLayoutProps;
