import { useState } from 'react';
import { CircleCheck, Flag } from 'lucide-react';
import { generatePath } from 'react-router';
import { Alert, Button, DetailList, ResultCard, StatusPill } from '@/components/ui';
import { JOB_STATUS } from '@/constants/jobStatus';
import { ROUTES } from '@/routes/paths';
import { confirmCompletion } from '@/services/jobService';
import { formatCurrency, formatDayTime, formatMinutes } from '@/utils/format';
import { jobUrl } from '@/utils/jobLinks';
import { BookingSummary } from '@/components/payments/PaymentStep';
import JobGate from './JobGate';
import { bookingOf } from './jobBooking';
import { JobBreadcrumbs, Panel, PhotoTile } from './JobParts';
import { errorMessage } from '@/utils/errors';

/** BookingSummary takes a quote; a job has the same details. */
function Satisfied({ job, onConfirmed }) {
  const [state, setState] = useState({ busy: false, error: '' });

  if (job.dispute?.open) {
    return (
      <Panel title="Are you satisfied?">
        <Alert variant="warning" title={`Dispute #${job.dispute.id} is open`}>
          You can’t confirm while AskMico reviews the case. Your money stays in escrow.
        </Alert>
        <Button
          to={generatePath(ROUTES.dispute, { id: job.dispute.id })}
          variant="secondary"
          fullWidth
        >
          View case
        </Button>
      </Panel>
    );
  }

  const handleConfirm = async () => {
    setState({ busy: true, error: '' });
    try {
      await confirmCompletion({ id: job.id });
      onConfirmed();
    } catch (error) {
      setState({ busy: false, error: errorMessage(error) });
    }
  };

  return (
    <Panel title="Are you satisfied?">
      <Button fullWidth leftIcon={<CircleCheck />} loading={state.busy} onClick={handleConfirm}>
        Yes, confirm completion
      </Button>
      <Button
        to={jobUrl(job.id, ROUTES.jobDispute)}
        variant="secondary"
        fullWidth
        leftIcon={<Flag />}
        disabled={state.busy}
      >
        No, raise a dispute
      </Button>
      {state.error && (
        <Alert variant="danger" title="We couldn’t confirm the job">
          {state.error}
        </Alert>
      )}
    </Panel>
  );
}

/** The provider says the work is finished; the customer confirms or disputes. */
function ConfirmCompletion({ job, reload }) {
  const { shortName } = job.provider;
  const status = JOB_STATUS[job.status];
  return (
    <div className="flex flex-col gap-6">
      <JobBreadcrumbs job={job} current="Confirm completion" />
      <div className="flex flex-col gap-2 sm:mt-8">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl sm:text-h1">{shortName} marked this job as done</h1>
          <StatusPill tone={status.tone}>Awaiting your confirmation</StatusPill>
        </div>
        <p>Check the work and the evidence below. Are you satisfied with the service?</p>
      </div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <Panel title="Completion evidence">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-label="Photos">
              {job.completion.photos.map((photo) => (
                <li key={photo.caption}>
                  <PhotoTile photo={photo} className="aspect-video w-full rounded-lg" />
                </li>
              ))}
            </ul>
            <DetailList
              items={[
                { label: 'Completed at', value: formatDayTime(job.doneAt) },
                { label: 'Time on site', value: formatMinutes(job.completion.minutesOnSite) },
                { label: `Note from ${shortName}`, value: job.completion.note },
              ]}
            />
          </Panel>
          {!job.dispute?.open && (
            <Alert variant="info" title="Auto-confirm in 72 hours">
              If you don’t respond, the job is confirmed automatically and escrow is released.
            </Alert>
          )}
        </div>
        <aside className="flex flex-col gap-5 lg:w-95">
          <Satisfied job={job} onConfirmed={reload} />
          <BookingSummary quote={bookingOf(job)} />
        </aside>
      </div>
    </div>
  );
}

/** Confirmed: escrow released. */
function JobCompleted({ job }) {
  const { shortName, name } = job.provider;
  const amount = formatCurrency(job.amount);
  return (
    <ResultCard
      icon={<CircleCheck />}
      tone="success"
      title="Job completed and funds released"
      items={[
        { label: 'Job', value: `#${job.id}` },
        { label: 'Released', value: `${amount} to ${name}` },
        { label: 'Completed', value: formatDayTime(job.doneAt) },
        {
          label: 'Status',
          value: (
            <StatusPill size="sm" tone="success">
              Completed
            </StatusPill>
          ),
        },
      ]}
      actions={
        <>
          {job.review ? (
            <Button to={jobUrl(job.id)} fullWidth>
              View job
            </Button>
          ) : (
            <Button to={jobUrl(job.id, ROUTES.jobReview)} fullWidth>
              Rate and review {shortName}
            </Button>
          )}
          <Button to={ROUTES.dashboard} variant="secondary" fullWidth>
            Back to dashboard
          </Button>
        </>
      }
    >
      Thanks for confirming. {amount} has been released from escrow to {shortName}. How did it go?
      Your rating helps other customers.
    </ResultCard>
  );
}

/** The job's status decides the screen; other jobs go back to the job page. */
export default function ConfirmCompletionPage() {
  return (
    <JobGate
      redirect={(job) =>
        !['awaiting-confirmation', 'completed'].includes(job.status) && jobUrl(job.id)
      }
    >
      {(job, reload) =>
        job.status === 'completed' ? (
          <JobCompleted job={job} />
        ) : (
          <ConfirmCompletion job={job} reload={reload} />
        )
      }
    </JobGate>
  );
}
