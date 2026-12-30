import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { Alert, Button, StatusPill } from '@/components/ui';
import { canAskForChange, isActiveJob, JOB_STATUS } from '@/constants/jobStatus';
import { formatCurrency, shortId } from '@/utils/format';
import { jobChatUrl } from '@/utils/jobLinks';
import AskChangeModal from './AskChangeModal';
import JobGate from './JobGate';
import {
  DetailsPanel,
  JobBreadcrumbs,
  JobStatusCard,
  ProgressUpdates,
  ProviderPanel,
  TaskList,
} from './JobParts';
import JobSideCards from './JobSideCards';
import ReportProblemModal from './ReportProblemModal';

function ExtraMoneyAlert({ job, onReport }) {
  const { shortName } = job.provider;
  return (
    <Alert
      variant="danger"
      title="Asked for extra money?"
      action={
        <button
          type="button"
          onClick={onReport}
          className="cursor-pointer text-sm font-semibold text-danger hover:underline"
        >
          Report it
        </button>
      }
    >
      Only pay what is in your approved quote. If {shortName} or anyone working for them asks for
      extra money outside the app, report it. It goes to AskMico Admin, not to the provider.
    </Alert>
  );
}

/** After an escrow top-up, the change is part of the job. */
function ToppedUpAlert({ job }) {
  return (
    <Alert variant="success" title="Escrow topped up">
      {formatCurrency(job.change.extra)} is in escrow for “{job.change.title}”.{' '}
      {job.provider.shortName} carries on with the new total of {formatCurrency(job.amount)}.
    </Alert>
  );
}

function Job({ job, reload }) {
  const status = JOB_STATUS[job.status];
  const { shortName } = job.provider;
  const [asking, setAsking] = useState(false);
  const [reporting, setReporting] = useState(false);
  // A pending provider change shows the button too; the dialog asks to answer it first.
  const showAsk = canAskForChange(job) || job.status === 'change-requested';
  return (
    <div className="flex flex-col gap-6">
      <JobBreadcrumbs job={job} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl sm:text-h1">{job.service}</h1>
            <StatusPill tone={status.tone}>{status.label}</StatusPill>
          </div>
          <p>
            Job #{shortId(job.id)} · Booking #{shortId(job.bookingId)}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {showAsk && (
            <Button
              variant="secondary"
              leftIcon={<MessageCircle />}
              onClick={() => setAsking(true)}
            >
              Ask for a change
            </Button>
          )}
          <Button to={jobChatUrl(job)} variant="secondary" leftIcon={<MessageCircle />}>
            Message {shortName}
          </Button>
        </div>
      </div>

      {isActiveJob(job) && job.status !== 'change-requested' && (
        <ExtraMoneyAlert job={job} onReport={() => setReporting(true)} />
      )}
      {job.status === 'in-progress' && job.change?.status === 'topped-up' && (
        <ToppedUpAlert job={job} />
      )}

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <JobStatusCard job={job} />
          <TaskList job={job} />
          <ProgressUpdates job={job} />
        </div>
        <aside className="flex flex-col gap-5 lg:w-95">
          <ProviderPanel job={job} />
          <DetailsPanel job={job} />
          <JobSideCards job={job} onChanged={reload} />
        </aside>
      </div>
      {reporting && <ReportProblemModal job={job} onClose={() => setReporting(false)} />}
      {asking && (
        <AskChangeModal
          job={job}
          onClose={() => setAsking(false)}
          onSent={() => {
            setAsking(false);
            reload();
          }}
        />
      )}
    </div>
  );
}

/** Job details: status, the provider's task list and updates, provider and payment. */
export default function JobPage() {
  return <JobGate>{(job, reload) => <Job job={job} reload={reload} />}</JobGate>;
}
