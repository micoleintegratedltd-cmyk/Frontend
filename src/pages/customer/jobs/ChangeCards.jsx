import { useState } from 'react';
import { CircleCheck, Flag, ShieldCheck, X } from 'lucide-react';
import { useNavigate } from 'react-router';
import {
  Alert,
  Button,
  ChoiceCard,
  DetailList,
  IconBadge,
  Modal,
  StatusPill,
} from '@/components/ui';
import { CHANGE_DECLINE_REASONS } from '@/constants/jobStatus';
import { ROUTES } from '@/routes/paths';
import { approveChange, declineChange } from '@/services/jobService';
import { formatCurrency } from '@/utils/format';
import { jobUrl } from '@/utils/jobLinks';
import { Panel } from './JobParts';
import { errorMessage } from '@/utils/errors';

/** Pick a reason; the job stops and part of the escrow comes back. */
function DeclineModal({ job, onClose }) {
  const navigate = useNavigate();
  const { shortName } = job.provider;
  const { refund } = job.change;
  const [reason, setReason] = useState('');
  const [state, setState] = useState({ sending: false, error: '' });

  const handleDecline = async () => {
    if (!reason) {
      setState({ sending: false, error: 'Choose why you’re declining' });
      return;
    }
    setState({ sending: true, error: '' });
    try {
      await declineChange({ id: job.id, reason });
      navigate(jobUrl(job.id, ROUTES.jobChangeDeclined));
    } catch (error) {
      setState({ sending: false, error: errorMessage(error) });
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      centered
      icon={<IconBadge icon={<Flag />} tone="warning" round />}
      title="Decline the change?"
    >
      <p className="text-center">
        {shortName} can’t finish the job at the old price, so the job will stop here. Choosing a
        reason is required.
      </p>
      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-label text-ink">Why are you declining? (required)</legend>
        {CHANGE_DECLINE_REASONS.map((option) => (
          <ChoiceCard
            key={option}
            name="decline-reason"
            value={option}
            title={option}
            checked={reason === option}
            disabled={state.sending}
            onChange={() => {
              setReason(option);
              setState({ sending: false, error: '' });
            }}
          />
        ))}
      </fieldset>
      <DetailList
        className="rounded-lg bg-primary-soft p-4"
        items={[
          {
            label: 'You get back',
            value: `${formatCurrency(refund.back)} (${refund.percentBack}%)`,
          },
          {
            label: `Kept for ${shortName}’s visit`,
            value: `${formatCurrency(refund.kept)} (${refund.percentKept}%)`,
          },
          { label: 'Checked by', value: 'AskMico, within 24 hours' },
        ]}
      />
      <p className="text-sm text-muted">
        AskMico looks at photos and messages from both of you. If {shortName}’s change wasn’t fair,
        you get the full {formatCurrency(job.change.agreedTotal)} back.
      </p>
      {state.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      <div className="flex flex-col gap-3">
        <Button fullWidth loading={state.sending} onClick={handleDecline}>
          Decline and stop the job
        </Button>
        <Button variant="secondary" fullWidth disabled={state.sending} onClick={onClose}>
          Go back
        </Button>
      </div>
    </Modal>
  );
}

function ChangeRequest({ job }) {
  const navigate = useNavigate();
  const { shortName } = job.provider;
  const [declining, setDeclining] = useState(false);
  const [state, setState] = useState({ approving: false, error: '' });

  const handleApprove = async () => {
    setState({ approving: true, error: '' });
    try {
      await approveChange({ id: job.id });
      navigate(jobUrl(job.id, ROUTES.jobChangeApproved));
    } catch (error) {
      setState({ approving: false, error: errorMessage(error) });
    }
  };

  return (
    <Panel title={`${shortName} asked to change the job`}>
      <p className="-mt-2">{job.change.note}</p>
      {state.error && (
        <Alert variant="danger" title="That didn’t work">
          {state.error}
        </Alert>
      )}
      <Button fullWidth loading={state.approving} onClick={handleApprove}>
        Approve change
      </Button>
      <Button
        variant="secondary"
        fullWidth
        disabled={state.approving}
        onClick={() => setDeclining(true)}
      >
        Decline with a reason
      </Button>
      {declining && <DeclineModal job={job} onClose={() => setDeclining(false)} />}
    </Panel>
  );
}

export function PriceChange({ change }) {
  return (
    <Panel title="Price change">
      <DetailList
        items={[
          { label: 'Agreed price', value: formatCurrency(change.agreedTotal) },
          { label: 'New total', value: formatCurrency(change.newTotal) },
          {
            label: 'Difference',
            value: `+${formatCurrency(change.extra)} (${change.percent}%)`,
          },
          change.checked
            ? {
                label: 'More than 10%',
                value: (
                  <StatusPill size="sm" tone="success">
                    Checked by AskMico
                  </StatusPill>
                ),
              }
            : {
                label: '10% or less',
                value: (
                  <StatusPill size="sm" tone="neutral">
                    No check needed
                  </StatusPill>
                ),
              },
        ]}
      />
    </Panel>
  );
}

function WhatHappensNext({ job }) {
  const { shortName } = job.provider;
  const { change } = job;
  const steps = [
    {
      icon: <CircleCheck className="text-success" />,
      text: `If you approve: you add ${formatCurrency(change.extra)} to escrow and ${shortName} carries on.`,
    },
    {
      icon: <X className="text-danger" />,
      text: `If you decline: the job stops. You pick a reason, and you get at least ${formatCurrency(change.refund.back)} back.`,
    },
    {
      icon: <ShieldCheck className="text-primary" />,
      text: change.checked
        ? 'Because this change is more than 10%, AskMico checked it first and will decide what is fair if you decline.'
        : 'If you decline, AskMico looks at both sides and decides what is fair.',
    },
  ];
  return (
    <Panel title="What happens next">
      <ul className="flex flex-col gap-3">
        {steps.map(({ icon, text }) => (
          <li key={text} className="flex gap-3">
            <span className="mt-0.5 flex shrink-0 *:size-5" aria-hidden="true">
              {icon}
            </span>
            {text}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** The provider asked to change the job: approve or decline with a reason. */
export default function ChangeCards({ job }) {
  return (
    <>
      <ChangeRequest job={job} />
      <PriceChange change={job.change} />
      <WhatHappensNext job={job} />
    </>
  );
}
