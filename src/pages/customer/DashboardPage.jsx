import { LoadError } from '@/components/ui';
import PageLoader from '@/components/layout/PageLoader';
import { useCustomer } from '@/hooks/useCustomer';
import { useServiceData } from '@/hooks/useServiceData';
import { getDashboard } from '@/services/dashboardService';
import { greeting } from '@/utils/greeting';
import ActiveProjects from './dashboard/ActiveProjects';
import QuickActions from './dashboard/QuickActions';
import Recommended from './dashboard/Recommended';
import SetupBanner from './dashboard/SetupBanner';
import { Disputes, LatestUpdates, UpcomingBooking } from './dashboard/SideCards';
import StatCards from './dashboard/StatCards';

/** Customer dashboard ("Finish setup first" opens from Post a project). */
export default function DashboardPage() {
  const { shell, startProject } = useCustomer();
  const { data, error } = useServiceData(getDashboard);

  if (error) {
    return <LoadError title="We couldn’t load your dashboard" error={error} />;
  }
  if (!data || !shell) return <PageLoader />;

  return (
    <div className="flex flex-col gap-6 sm:pt-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl">
          {greeting()}, {shell.user.firstName} 👋
        </h1>
        <p>What can we help you get done today?</p>
      </div>

      {!shell.setup.complete && <SetupBanner setup={shell.setup} />}
      <QuickActions setupComplete={shell.setup.complete} onStartProject={startProject} />
      <StatCards stats={data.stats} />

      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <ActiveProjects projects={data.activeProjects} />
          <Recommended providers={data.recommended} />
        </div>
        <div className="flex flex-col gap-5 xl:w-105">
          <UpcomingBooking booking={data.upcomingBooking} />
          <LatestUpdates updates={data.updates} />
          <Disputes disputes={data.disputes} />
        </div>
      </div>
    </div>
  );
}
