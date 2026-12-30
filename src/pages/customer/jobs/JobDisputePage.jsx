import { useState } from 'react';
import { CircleCheck, Flag, Send } from 'lucide-react';
import { generatePath, useNavigate, useSearchParams } from 'react-router';
import MediaPicker from '@/components/projects/MediaPicker';
import VoiceNoteInput from '@/components/voice/VoiceNoteInput';
import VoiceTypingButton from '@/components/voice/VoiceTypingButton';
import {
  Alert,
  Button,
  Card,
  DetailList,
  IconBadge,
  Modal,
  Select,
  StatusPill,
  Textarea,
} from '@/components/ui';
import { DISPUTE_REASONS } from '@/constants/disputeReasons';
import { ROUTES } from '@/routes/paths';
import { raiseDispute } from '@/services/disputeService';
import { formatCurrency, shortId } from '@/utils/format';
import { jobChatUrl, jobUrl } from '@/utils/jobLinks';
import JobGate from './JobGate';
import { JobBreadcrumbs, Panel } from './JobParts';
import { errorMessage } from '@/utils/errors';

const DISPUTABLE = [
  'upcoming',
  'in-progress',
  'change-requested',
  'top-up-due',
  'awaiting-confirmation',
  'stopped',
];

/** The case is open; funds stay in escrow. */
function SubmittedModal({ job, dispute, onClose }) {
  const { shortName } = job.provider;
  return (
    <Modal
      open
      onClose={onClose}
      centered
      icon={<IconBadge icon={<Flag />} tone="warning" round />}
      title="Dispute submitted to our team"
    >
      <p className="text-center">
        Case #{shortId(dispute.id)} is open. Your {formatCurrency(job.amount)} stays in escrow.{' '}
        {shortName} must respond within 24 hours, or the case is decided in your favour.
      </p>
      <DetailList
        className="rounded-lg bg-surface p-5"
        items={[
          { label: 'Case', value: `#${dispute.id}` },
          { label: 'Job', value: `#${job.id}` },
          { label: 'Funds', value: 'Held in escrow' },
          {
            label: 'Status',
            value: (
              <StatusPill size="sm" tone="warning">
                Under review
              </StatusPill>
            ),
          },
        ]}
      />
      <div className="flex flex-col gap-3">
        <Button to={generatePath(ROUTES.dispute, { id: dispute.id })} fullWidth>
          Track dispute
        </Button>
        <Button to={jobChatUrl(job)} variant="secondary" fullWidth>
          Message {shortName}
        </Button>
      </div>
    </Modal>
  );
}

function HowItWorks({ job }) {
  const steps = [
    `${job.provider.shortName} is notified and can respond or fix it`,
    'An AskMico admin reviews both sides',
    'Funds are released or refunded based on the outcome. A refund always pays the provider’s transport fare first.',
  ];
  return (
    <Panel title="How it works">
      <ul className="flex flex-col gap-3">
        {steps.map((step) => (
          <li key={step} className="flex gap-3">
            <CircleCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
            {step}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function RaiseDispute({ job }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [reason, setReason] = useState(
    DISPUTE_REASONS.includes(params.get('reason')) ? params.get('reason') : DISPUTE_REASONS[0],
  );
  const [description, setDescription] = useState('');
  const [voice, setVoice] = useState(null);
  const [media, setMedia] = useState([]);
  const [state, setState] = useState({ sending: false, error: '', fieldError: '', dispute: null });
  const back =
    job.status === 'awaiting-confirmation' ? jobUrl(job.id, ROUTES.jobComplete) : jobUrl(job.id);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!description.trim() && !voice) {
      setState((current) => ({
        ...current,
        fieldError: 'Tell us what happened, or record a voice note',
      }));
      return;
    }
    setState({ sending: true, error: '', fieldError: '', dispute: null });
    try {
      const dispute = await raiseDispute({
        jobId: job.id,
        reason,
        description: description.trim(),
        files: media.map((item) => item.file),
        voiceNote: voice?.blob ?? null,
      });
      setState({ sending: false, error: '', fieldError: '', dispute });
    } catch (error) {
      setState({ sending: false, error: errorMessage(error), fieldError: '', dispute: null });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <JobBreadcrumbs job={job} current="Raise a dispute" />
      <div className="flex flex-col gap-2 sm:mt-8">
        <h1 className="text-3xl sm:text-h1">Raise a dispute</h1>
        <p>Tell us what’s wrong. Funds stay in escrow while our admin team reviews it.</p>
      </div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <Card
          as="form"
          rounded="xl"
          noValidate
          onSubmit={handleSubmit}
          className="flex min-w-0 flex-1 flex-col gap-5 p-5 sm:p-6"
        >
          <Select
            label="Reason"
            leftIcon={<Flag />}
            options={DISPUTE_REASONS.map((value) => ({ value, label: value }))}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
          <Textarea
            label="What happened?"
            placeholder="Say what’s wrong and when you noticed it"
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              setState((current) => ({ ...current, fieldError: '' }));
            }}
            error={state.fieldError}
            action={
              <VoiceTypingButton
                label="What happened?"
                value={description}
                onText={(text) => {
                  setDescription(text);
                  setState((current) => ({ ...current, fieldError: '' }));
                }}
              />
            }
          />
          <VoiceNoteInput
            value={voice}
            onChange={setVoice}
            title="Explain with your voice"
            hint="English, Pidgin, Yoruba, Igbo or Hausa. Typing still works."
          />
          <MediaPicker
            media={media}
            onChange={setMedia}
            title="Add photos or videos"
            hint="Show the problem clearly"
            kinds={['image', 'video']}
            upload="disputeFile"
          />
          {state.error && (
            <Alert variant="danger" title="We couldn’t submit your dispute">
              {state.error}
            </Alert>
          )}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button to={back} variant="secondary" disabled={state.sending}>
              Cancel
            </Button>
            <Button type="submit" leftIcon={<Send />} loading={state.sending}>
              Submit dispute
            </Button>
          </div>
        </Card>
        <aside className="lg:w-95">
          <HowItWorks job={job} />
        </aside>
      </div>
      {state.dispute && (
        <SubmittedModal
          job={job}
          dispute={state.dispute}
          onClose={() => navigate(jobUrl(job.id), { replace: true })}
        />
      )}
    </div>
  );
}

/** Raise a dispute about a job ("No, raise a dispute"; sends ?reason=). */
export default function JobDisputePage() {
  return (
    <JobGate
      redirect={(job) => {
        if (job.dispute?.open) return generatePath(ROUTES.dispute, { id: job.dispute.id });
        return !DISPUTABLE.includes(job.status) && jobUrl(job.id);
      }}
    >
      {(job) => <RaiseDispute job={job} />}
    </JobGate>
  );
}
