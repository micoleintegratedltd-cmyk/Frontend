import { Flag } from 'lucide-react';
import { generatePath } from 'react-router';
import { Button, Card, LoadError, Spinner } from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getProjectDisputes } from '@/services/disputeService';
import { formatDay, shortId } from '@/utils/format';
import { DisputeStatusPill } from '../disputes/DisputeParts';

const newDisputeUrl = (jobId) => `${ROUTES.disputeNew}?job=${jobId}`;

function DisputeRow({ dispute }) {
  return (
    <li className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:px-6">
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="font-semibold text-ink">
          #{shortId(dispute.id)} · {dispute.reason}
        </span>
        <span className="text-sm text-muted">
          {dispute.job.provider.name} · opened {formatDay(dispute.openedAt)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 sm:w-80">
        <DisputeStatusPill dispute={dispute} size="sm" />
        <Button
          to={generatePath(ROUTES.dispute, { id: dispute.id })}
          variant="secondary"
          size="sm"
          className="shrink-0"
        >
          {dispute.open ? 'Track' : 'View'}
        </Button>
      </div>
    </li>
  );
}

/** Disputes tab: cases on this project, and a way to raise one while a job is running. */
export default function DisputesTab({ projectId }) {
  const { data, error } = useServiceData(getProjectDisputes, { projectId });

  if (error) {
    return <LoadError title="We couldn’t load disputes" error={error} />;
  }
  if (!data) {
    return (
      <div className="flex justify-center py-10 text-primary">
        <Spinner size="lg" label="Loading disputes" />
      </div>
    );
  }

  const raise = data.jobs[0] && (
    <Button to={newDisputeUrl(data.jobs[0].id)} variant="secondary" size="sm" leftIcon={<Flag />}>
      Raise a dispute
    </Button>
  );

  if (data.disputes.length === 0) {
    return (
      <Card rounded="xl" className="flex flex-col items-start gap-4 p-6">
        <div>
          <h2 className="text-lead font-bold text-ink">No disputes</h2>
          <p className="mt-1">
            {raise
              ? 'If something goes wrong with the work, raise a dispute. Your money stays in escrow until it’s resolved.'
              : 'You can raise a dispute once this project has a booking or payment.'}
          </p>
        </div>
        {raise}
      </Card>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      <Card as="ul" rounded="xl" className="divide-y divide-border" aria-label="Disputes">
        {data.disputes.map((dispute) => (
          <DisputeRow key={dispute.id} dispute={dispute} />
        ))}
      </Card>
      {raise && <div>{raise}</div>}
    </div>
  );
}
