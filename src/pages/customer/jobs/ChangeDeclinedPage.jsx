import { CircleAlert, CircleCheck, Eye, RefreshCw } from 'lucide-react';
import { Alert, Button, ResultCard, StatusPill } from '@/components/ui';
import { formatCurrency } from '@/utils/format';
import { jobUrl } from '@/utils/jobLinks';
import { searchUrl } from '@/utils/searchParams';
import JobGate from './JobGate';

function NextSteps({ job }) {
  const { shortName } = job.provider;
  const kept = formatCurrency(job.change.refund.kept);
  const steps = [
    { icon: <Eye />, text: `AskMico checks ${shortName}’s photos and your reason.` },
    {
      icon: <CircleCheck />,
      text: `If the change was fair, the ${kept} goes to ${shortName} for their visit.`,
    },
    {
      icon: <RefreshCw />,
      text: `If it wasn’t, you get the ${kept} back too, and it shows on ${shortName}’s record.`,
    },
  ];
  return (
    <div className="flex w-full flex-col gap-3 text-left">
      <h2 className="font-bold text-ink">What happens next</h2>
      <ul className="flex flex-col gap-2.5 text-sm">
        {steps.map(({ icon, text }) => (
          <li key={text} className="flex gap-2.5">
            <span className="flex shrink-0 text-primary *:size-5" aria-hidden="true">
              {icon}
            </span>
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Decision({ job }) {
  const { shortName } = job.provider;
  const kept = formatCurrency(job.change.refund.kept);
  return job.change.decision === 'fair' ? (
    <Alert variant="info" title="AskMico decided the change was fair" className="text-left">
      {kept} went to {shortName} for their visit and {formatCurrency(job.refunded)} was refunded to
      you.
    </Alert>
  ) : (
    <Alert variant="success" title="AskMico decided in your favour" className="text-left">
      The change wasn’t fair, so you got the {kept} back too: {formatCurrency(job.refunded)} in all.
      It shows on {shortName}’s record.
    </Alert>
  );
}

function ChangeDeclined({ job }) {
  const { shortName, trade, category } = job.provider;
  const { change } = job;
  const decided = Boolean(change.decision);
  const kept = formatCurrency(change.refund.kept);
  const heldValue =
    {
      fair: `${kept} paid to ${shortName}`,
      unfair: `${kept} refunded to you`,
    }[change.decision] ?? `${kept} until AskMico decides`;

  return (
    <ResultCard
      icon={<CircleAlert className="text-danger" />}
      tone="warning"
      title="You declined the change"
      items={[
        { label: 'Your reason', value: change.reason },
        { label: 'You get back', value: `${formatCurrency(change.refund.back)} now` },
        { label: `Held for ${shortName}’s visit`, value: heldValue },
        {
          label: 'Status',
          value: (
            <StatusPill size="sm" tone={decided ? 'success' : 'warning'}>
              {decided ? 'Decided' : 'AskMico reviewing'}
            </StatusPill>
          ),
        },
      ]}
      actions={
        <>
          {decided ? <Decision job={job} /> : <NextSteps job={job} />}
          <div className="flex w-full flex-col gap-3">
            <Button to={searchUrl({ q: trade, category })} fullWidth>
              Find another {trade.toLowerCase()}
            </Button>
            <Button to={jobUrl(job.id)} variant="secondary" fullWidth>
              Back to job
            </Button>
          </div>
        </>
      }
    >
      The job has stopped. Your reason was sent to {shortName}.{' '}
      {decided
        ? 'AskMico looked at both sides and made a decision.'
        : 'AskMico will look at both sides within 24 hours and tell you the result.'}
    </ResultCard>
  );
}

/** After declining: part of the escrow comes back now, AskMico decides the rest. */
export default function ChangeDeclinedPage() {
  return (
    <JobGate redirect={(job) => job.change?.status !== 'declined' && jobUrl(job.id)}>
      {(job) => <ChangeDeclined job={job} />}
    </JobGate>
  );
}
