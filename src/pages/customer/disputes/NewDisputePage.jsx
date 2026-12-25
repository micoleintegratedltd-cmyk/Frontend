import { useState } from 'react';
import { ArrowRight, BriefcaseBusiness, CircleCheck } from 'lucide-react';
import { generatePath, useNavigate, useSearchParams } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import MediaPicker from '@/components/projects/MediaPicker';
import VoiceTypingButton from '@/components/voice/VoiceTypingButton';
import {
  Alert,
  Breadcrumbs,
  Button,
  Card,
  Chip,
  DetailList,
  IconBadge,
  LoadError,
  Modal,
  Select,
  Textarea,
  TextLink,
} from '@/components/ui';
import { DISPUTE_REASONS } from '@/constants/disputeReasons';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getDisputeOptions, raiseDispute } from '@/services/disputeService';
import { formatCurrency, formatDayTime, shortId } from '@/utils/format';
import { DisputeSteps, ProjectPanel } from './DisputeParts';
import { errorMessage } from '@/utils/errors';

const NEXT_STEPS = [
  ['Provider responds', 'Within 24 hours'],
  ['AskMico reviews', 'Our team checks both sides'],
  ['Decision', 'Release, or refund minus transport fare'],
];

/** The case is open. */
function SubmittedModal({ dispute }) {
  const navigate = useNavigate();
  const { job } = dispute;
  return (
    <Modal
      open
      onClose={() => navigate(ROUTES.disputes)}
      icon={<IconBadge icon={<CircleCheck />} tone="success" />}
      title="Dispute submitted"
    >
      <p>
        Case #{shortId(dispute.id)} is open. {job.provider.name} has 24 hours to respond, and your{' '}
        {formatCurrency(job.amount)} stays in escrow until it’s resolved.
      </p>
      <DetailList
        className="rounded-lg bg-surface p-4"
        items={[
          { label: 'Case', value: `#${dispute.id}` },
          { label: 'Project', value: job.service },
          { label: 'Response due', value: formatDayTime(dispute.respondBy) },
        ]}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Button to={ROUTES.disputes} variant="secondary">
          Back to disputes
        </Button>
        <Button to={generatePath(ROUTES.dispute, { id: dispute.id })} rightIcon={<ArrowRight />}>
          Track dispute
        </Button>
      </div>
    </Modal>
  );
}

function NewDispute({ jobs }) {
  const [params] = useSearchParams();
  const preset = jobs.find((job) => job.id === params.get('job'));
  const [jobId, setJobId] = useState(preset?.id ?? jobs[0].id);
  const [reason, setReason] = useState(DISPUTE_REASONS[0]);
  const [description, setDescription] = useState('');
  const [media, setMedia] = useState([]);
  const [state, setState] = useState({ sending: false, error: '', fieldError: '', dispute: null });
  const job = jobs.find((item) => item.id === jobId);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!description.trim()) {
      setState((current) => ({ ...current, fieldError: 'Tell us what happened' }));
      return;
    }
    setState({ sending: true, error: '', fieldError: '', dispute: null });
    try {
      const dispute = await raiseDispute({
        jobId,
        reason,
        description: description.trim(),
        files: media.map((item) => item.file),
      });
      setState({ sending: false, error: '', fieldError: '', dispute });
    } catch (error) {
      setState({ sending: false, error: errorMessage(error), fieldError: '', dispute: null });
    }
  };

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
      <Card
        as="form"
        rounded="xl"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-w-0 flex-1 flex-col gap-5 p-5 sm:p-6"
      >
        <Select
          label="Which project is this about?"
          leftIcon={<BriefcaseBusiness />}
          helperText="Only projects with a booking or payment can be disputed."
          options={jobs.map((item) => ({
            value: item.id,
            label: `${item.service} · ${item.provider.name}`,
          }))}
          value={jobId}
          onChange={(event) => setJobId(event.target.value)}
        />
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-label text-ink">Reason</legend>
          <div className="flex flex-wrap gap-2.5">
            {DISPUTE_REASONS.map((item) => (
              <Chip key={item} selected={reason === item} onClick={() => setReason(item)}>
                {item}
              </Chip>
            ))}
          </div>
        </fieldset>
        <Textarea
          label="What happened?"
          placeholder="Say what went wrong and when"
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
        <MediaPicker
          media={media}
          onChange={setMedia}
          title="Add photos, videos or receipts"
          hint="Helps us decide faster"
          upload="disputeFile"
        />
        {state.error && (
          <Alert variant="danger" title="We couldn’t submit your dispute">
            {state.error}
          </Alert>
        )}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button to={ROUTES.disputes} variant="secondary" disabled={state.sending}>
            Cancel
          </Button>
          <Button type="submit" rightIcon={<ArrowRight />} loading={state.sending}>
            Submit dispute
          </Button>
        </div>
      </Card>
      <aside className="flex flex-col gap-5 lg:w-95">
        <ProjectPanel job={job} />
        <DisputeSteps title="What happens next" steps={NEXT_STEPS} />
        <Alert variant="info" title="Your money stays in escrow">
          Nothing is released to the provider while the dispute is open.
        </Alert>
      </aside>
      {state.dispute && <SubmittedModal dispute={state.dispute} />}
    </div>
  );
}

/** Raise a dispute on any project that has a booking or payment (?job= picks one). */
export default function NewDisputePage() {
  const { data: jobs, error } = useServiceData(getDisputeOptions);

  let content;
  if (error && !jobs) {
    content = <LoadError title="We couldn’t load your projects" error={error} />;
  } else if (!jobs) {
    content = <PageLoader />;
  } else if (!jobs.length) {
    content = (
      <Alert variant="info" title="Nothing to dispute right now">
        Only projects with a booking or payment can be disputed, and each one can have one open
        case. <TextLink to={ROUTES.myProjects}>Go to My projects</TextLink>
      </Alert>
    );
  } else {
    content = <NewDispute jobs={jobs} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs
        items={[{ label: 'Disputes', to: ROUTES.disputes }, { label: 'Raise a dispute' }]}
      />
      <div className="flex flex-col gap-2 sm:mt-8">
        <h1 className="text-3xl sm:text-h1">Raise a dispute</h1>
        <p>
          Tell us what went wrong. The provider is notified straight away and has 24 hours to
          respond.
        </p>
      </div>
      {content}
    </div>
  );
}
