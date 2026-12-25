import { useEffect, useState } from 'react';
import { generatePath, useNavigate } from 'react-router';
import { Alert, Button, StatusPill } from '@/components/ui';
import { DISPUTE_STATUS } from '@/constants/disputeReasons';
import { ROUTES } from '@/routes/paths';
import { JOB_DEMO, simulateProvider } from '@/services/jobService';
import { formatCurrency, formatShortDate } from '@/utils/format';
import ChangeCards from './ChangeCards';
import { jobUrl } from '@/utils/jobLinks';
import { Panel } from './JobParts';
import { errorMessage } from '@/utils/errors';

const DEMOS = {
  upcoming: [
    {
      action: 'start',
      title: 'Demo: provider arrives',
      text: (name) => `When ${name} arrives on the work day, the job moves to In progress.`,
      label: 'Start the job',
    },
  ],
  'in-progress': [
    {
      action: 'done',
      title: 'Demo: provider marks job done',
      text: (name) => `When ${name} marks the job as done, you’ll get a notification to confirm.`,
      label: 'View completion request',
    },
    {
      action: 'change',
      text: (name) => `Or see what happens when ${name} asks to change the job.`,
      label: 'Provider asks for a change',
    },
  ],
};

/** Mock only: does what the provider would do, so every job state can be reached. */
function DemoCard({ job, onChanged }) {
  const navigate = useNavigate();
  const [state, setState] = useState({ busy: null, error: '' });
  const demos = DEMOS[job.status];
  if (!JOB_DEMO || !demos) return null;

  const run = async (action) => {
    setState({ busy: action, error: '' });
    try {
      await simulateProvider({ id: job.id, action });
      if (action === 'done') navigate(jobUrl(job.id, ROUTES.jobComplete));
      else onChanged();
    } catch (error) {
      setState({ busy: null, error: errorMessage(error) });
    }
  };

  const [first, ...more] = demos;
  return (
    <Panel title={first.title}>
      <p className="-mt-2">{first.text(job.provider.shortName)}</p>
      <Button fullWidth loading={state.busy === first.action} onClick={() => run(first.action)}>
        {first.label}
      </Button>
      {more.map((demo) => (
        <div key={demo.action} className="flex flex-col gap-3">
          <p className="text-sm text-muted">{demo.text(job.provider.shortName)}</p>
          <Button
            variant="secondary"
            fullWidth
            loading={state.busy === demo.action}
            onClick={() => run(demo.action)}
          >
            {demo.label}
          </Button>
        </div>
      ))}
      {state.error && (
        <Alert variant="danger" title="That didn’t work">
          {state.error}
        </Alert>
      )}
    </Panel>
  );
}

function DisputeCard({ job }) {
  const status = DISPUTE_STATUS[job.dispute.status];
  return (
    <Panel
      title={`Dispute #${job.dispute.id}`}
      action={
        <StatusPill size="sm" tone={status.tone}>
          {status.label}
        </StatusPill>
      }
    >
      <p className="-mt-2">
        {job.dispute.open
          ? 'Your money stays in escrow until AskMico closes the case.'
          : 'This case is closed. You can still read what was decided.'}
      </p>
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

function AwaitingCard({ job }) {
  const { shortName } = job.provider;
  return (
    <Panel title={`${shortName} marked this job as done`}>
      <p className="-mt-2">
        Check the work and the evidence, then confirm to release {formatCurrency(job.amount)} to{' '}
        {shortName}.
      </p>
      <Button to={jobUrl(job.id, ROUTES.jobComplete)} fullWidth>
        Review and confirm
      </Button>
    </Panel>
  );
}

function CompletedCard({ job }) {
  const { shortName } = job.provider;
  return (
    <Panel title="Job completed">
      <p className="-mt-2">
        {formatCurrency(job.amount)} was released to {shortName} on{' '}
        {formatShortDate(job.confirmedAt)}.
      </p>
      {job.review ? (
        <p className="text-sm text-muted">
          You rated {shortName} {job.review.rating}★. Thanks for your review.
        </p>
      ) : (
        <Button to={jobUrl(job.id, ROUTES.jobReview)} fullWidth>
          Rate and review {shortName}
        </Button>
      )}
    </Panel>
  );
}

/** Waiting for the provider to price the customer's change; checks every 2 s. */
function PriceWaitingCard({ job, onChanged }) {
  useEffect(() => {
    const timer = setInterval(onChanged, 2000);
    return () => clearInterval(timer);
  }, [onChanged]);

  return (
    <Panel
      title="Change sent"
      action={
        <StatusPill size="sm" tone="warning">
          Waiting for price
        </StatusPill>
      }
    >
      <p className="-mt-2">
        You asked {job.provider.shortName}: “{job.change.request}”. You’ll get a new price to
        approve here.
      </p>
    </Panel>
  );
}

/** The change is approved; the job waits for the escrow top-up. */
function TopUpCard({ job }) {
  const { shortName } = job.provider;
  return (
    <Panel title={`Top up ${formatCurrency(job.change.extra)} to carry on`}>
      <p className="-mt-2">
        You approved “{job.change.title}”. {shortName} carries on once the top-up is in escrow.
      </p>
      <Button to={jobUrl(job.id, ROUTES.jobTopUp)} fullWidth>
        Top up {formatCurrency(job.change.extra)}
      </Button>
    </Panel>
  );
}

/** The customer declined; the job stopped while AskMico decides (or has decided). */
function DeclinedCard({ job }) {
  const decided = Boolean(job.change.decision);
  return (
    <Panel
      title="You declined the change"
      action={
        <StatusPill size="sm" tone={decided ? 'success' : 'warning'}>
          {decided ? 'Decided' : 'AskMico reviewing'}
        </StatusPill>
      }
    >
      <p className="-mt-2">
        {decided
          ? `${formatCurrency(job.refunded)} has been refunded to you.`
          : `${formatCurrency(job.change.refund.back)} is on its way back to you. AskMico decides who gets the other ${formatCurrency(job.change.refund.kept)}.`}
      </p>
      <Button to={jobUrl(job.id, ROUTES.jobChangeDeclined)} variant="secondary" fullWidth>
        {decided ? 'See the decision' : 'What happens next'}
      </Button>
    </Panel>
  );
}

function StatusCards({ job, onChanged }) {
  if (job.status === 'change-requested') return <ChangeCards job={job} />;
  if (job.status === 'top-up-due') return <TopUpCard job={job} />;
  if (job.change?.status === 'declined') return <DeclinedCard job={job} />;
  if (job.status === 'awaiting-confirmation') return <AwaitingCard job={job} />;
  if (job.status === 'completed') return <CompletedCard job={job} />;
  if (job.change?.status === 'asked') {
    return (
      <>
        <PriceWaitingCard job={job} onChanged={onChanged} />
        <DemoCard job={job} onChanged={onChanged} />
      </>
    );
  }
  return <DemoCard job={job} onChanged={onChanged} />;
}

/** An open dispute holds everything; a closed one is listed under the usual cards. */
export default function JobSideCards({ job, onChanged }) {
  if (job.dispute?.open) return <DisputeCard job={job} />;
  return (
    <>
      <StatusCards job={job} onChanged={onChanged} />
      {job.dispute && <DisputeCard job={job} />}
    </>
  );
}
