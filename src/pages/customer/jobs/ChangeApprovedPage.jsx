import { CircleCheck } from 'lucide-react';
import { Button, ResultCard, StatusPill, TextLink } from '@/components/ui';
import { ROUTES } from '@/routes/paths';
import { formatCurrency } from '@/utils/format';
import { jobChatUrl, jobUrl } from '@/utils/jobLinks';
import JobGate from './JobGate';

function ChangeApproved({ job }) {
  const { shortName } = job.provider;
  const { change } = job;
  const extra = formatCurrency(change.extra);
  return (
    <ResultCard
      icon={<CircleCheck className="text-success" />}
      title="Change approved. Top up to carry on"
      items={[
        { label: 'Change', value: change.title },
        { label: 'New total', value: formatCurrency(change.newTotal) },
        { label: 'Top up', value: `${extra} now` },
        {
          label: 'Status',
          value: (
            <StatusPill size="sm" tone="success">
              Approved
            </StatusPill>
          ),
        },
      ]}
      actions={
        <div className="flex w-full flex-col items-center gap-3">
          <Button to={jobUrl(job.id, ROUTES.jobTopUp)} fullWidth>
            Top up {extra}
          </Button>
          <Button to={jobChatUrl(job)} variant="secondary" fullWidth>
            Message {shortName}
          </Button>
          <TextLink to={jobUrl(job.id)} className="mt-2">
            Back to job
          </TextLink>
        </div>
      }
    >
      You said yes to {shortName}’s change. Add {extra} to escrow and {shortName} carries on today.
      {change.checked && ' AskMico already checked this change because it adds more than 10%.'}
    </ResultCard>
  );
}

/** The customer approved the provider's change; next, top up escrow. */
export default function ChangeApprovedPage() {
  return (
    <JobGate redirect={(job) => job.status !== 'top-up-due' && jobUrl(job.id)}>
      {(job) => <ChangeApproved job={job} />}
    </JobGate>
  );
}
