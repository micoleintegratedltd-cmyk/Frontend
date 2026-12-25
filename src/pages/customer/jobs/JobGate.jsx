import { generatePath, Navigate, useParams } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import { LoadError, TextLink } from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getJob } from '@/services/jobService';

/** `redirect(job)` returns a path when this page doesn’t fit the job’s status. */
export default function JobGate({ redirect, children }) {
  const { id } = useParams();
  const { data: job, error, reload } = useServiceData(getJob, { id });

  // Real API: a job that isn't paid yet opens its quote.
  if (error?.data?.code === 'NOT_HIRED') {
    return <Navigate to={generatePath(ROUTES.quote, { id: error.data.quoteId })} replace />;
  }
  if (error && !job) {
    return (
      <LoadError title="We couldn’t open this job" error={error}>
        <TextLink to={ROUTES.myProjects}>Back to My projects</TextLink>
      </LoadError>
    );
  }
  if (!job || job.id !== id) return <PageLoader />;
  const elsewhere = redirect?.(job);
  if (elsewhere) return <Navigate to={elsewhere} replace />;
  return children(job, reload);
}
