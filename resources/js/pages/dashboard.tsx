import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { ActiveProjects } from '@/components/dashboard/active-projects';
import { CategoryReturns } from '@/components/dashboard/category-returns';
import { KpiTiles } from '@/components/dashboard/kpi-tiles';
import { RecentActivity } from '@/components/dashboard/recent-activity';
import { BalanceCard } from '@/components/investments/balance-card';
import { ReminderBanner } from '@/components/investments/reminder-banner';
import { Disclaimer } from '@/components/shared/disclaimer';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/lib/i18n';
import { index as projects } from '@/routes/projects';
import type { PageLayoutProps } from '@/types';
import type { DashboardProps } from '@/types/dashboard';

/**
 * Investor home (route "dashboard", brief §03 Dashboard), built to the Figma
 * frames "02 · Почетна (Dashboard)", "03 · Desktop" and, since task 18,
 * "18.3 · Dashboard – unallocated reminder". Data comes from
 * DashboardController; this page only lays it out.
 */
export default function Dashboard({
    balance,
    portfolio,
    projects: projectFigures,
    activeProjects,
    recentUpdates,
}: DashboardProps) {
    const { demoMode } = usePage().props;
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('My overview')} />

            <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:gap-6">
                <ReminderBanner unallocatedEur={balance.unallocatedEur} />

                <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
                    <BalanceCard balance={balance} />
                    <KpiTiles
                        projects={projectFigures}
                        myProjects={portfolio?.projectCount ?? 0}
                    />
                </div>

                <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
                    {portfolio !== null && (
                        <CategoryReturns allocations={portfolio.categories} />
                    )}
                    <RecentActivity updates={recentUpdates} />
                </div>

                {/* Desktop shows the active projects; mobile the "View projects" button (Figma). */}
                <div className="hidden md:block">
                    <ActiveProjects projects={activeProjects} />
                </div>

                <Button asChild size="lg" className="min-h-12 w-full md:hidden">
                    <Link href={projects()}>
                        {t('View projects')}
                        <ArrowRight aria-hidden />
                    </Link>
                </Button>

                <Disclaimer className="rounded-xl bg-ivory-100 px-4 py-3">
                    {t(
                        'Historical returns are not a guarantee of future results.',
                    )}
                    {demoMode && ` ${t('Figures are simulated for the demo.')}`}
                </Disclaimer>
            </div>
        </>
    );
}

Dashboard.layout = {
    titleKey: 'My overview',
} satisfies PageLayoutProps;
