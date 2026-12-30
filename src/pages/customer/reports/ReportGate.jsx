import { useEffect } from 'react';
import { useParams } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import { LoadError, TextLink } from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getReport } from '@/services/disputeService';

/** Loads the report for /reports/:id/*. Until AskMico resolves it, checks again every 2 s. */
export default function ReportGate({ children }) {
  const { id } = useParams();
  const { data: report, error, reload } = useServiceData(getReport, { id });
  const waiting = report && report.status !== 'resolved';

  useEffect(() => {
    if (!waiting) return undefined;
    const timer = setInterval(reload, 2000);
    return () => clearInterval(timer);
  }, [waiting, reload]);

  if (error && !report) {
    return (
      <LoadError title="We couldn’t open this report" error={error}>
        <TextLink to={ROUTES.myProjects}>Back to My projects</TextLink>
      </LoadError>
    );
  }
  if (!report || report.id !== id) return <PageLoader />;
  return children(report);
}
