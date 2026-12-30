import { useRef, useState } from 'react';
import {
  BriefcaseBusiness,
  Clock,
  Flag,
  MessageCircle,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { useParams } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import {
  Alert,
  Breadcrumbs,
  Button,
  DetailList,
  IconBadge,
  LoadError,
  Modal,
  TextLink,
  Timeline,
} from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { addEvidence, getDispute, withdrawDispute } from '@/services/disputeService';
import { cn } from '@/utils/cn';
import {
  formatCurrency,
  formatDay,
  formatDayTime,
  formatTime,
  formatWeekday,
  shortId,
} from '@/utils/format';
import { jobChatUrl, jobUrl } from '@/utils/jobLinks';
import { Panel } from '../jobs/JobParts';
import { DisputeStatusPill, FileTile, ProjectPanel } from './DisputeParts';
import { useUploadRules } from '@/hooks/useUploadRules';
import { uploadError } from '@/utils/uploadRules';
import { errorMessage } from '@/utils/errors';

function Banner({ dispute }) {
  const { shortName, name } = dispute.job.provider;
  if (dispute.status === 'awaiting-response') {
    return (
      <Alert
        variant="warning"
        icon={<Clock />}
        title={
          dispute.hoursLeft
            ? `${shortName} has ${dispute.hoursLeft} hour${dispute.hoursLeft === 1 ? '' : 's'} left to respond`
            : `${shortName} didn’t respond in time`
        }
      >
        If they don’t reply within 24 hours, our team reviews the case using your evidence.
      </Alert>
    );
  }
  if (dispute.status === 'reviewing') {
    return (
      <Alert variant="info" title="AskMico is reviewing your case">
        {name} has replied. Our team checks both sides and usually decides within 2 working days.
      </Alert>
    );
  }
  if (dispute.status === 'withdrawn') {
    return (
      <Alert variant="info" title="You withdrew this dispute">
        The case is closed and escrow carries on as normal.
      </Alert>
    );
  }
  return (
    <Alert variant="success" title="This case is closed">
      {dispute.decision}
    </Alert>
  );
}

function stepsOf(dispute) {
  const { status } = dispute;
  const awaiting = status === 'awaiting-response';
  const reviewing = status === 'reviewing';
  const decided = ['refunded', 'released', 'closed'].includes(status);
  let responseText = `Due ${formatDayTime(dispute.respondBy)}`;
  if (dispute.providerRespondedAt) {
    responseText = `Replied ${formatDayTime(dispute.providerRespondedAt)}`;
  } else if (!awaiting) {
    responseText = 'No reply';
  }
  return [
    { title: 'Dispute raised', text: formatDayTime(dispute.openedAt), status: 'done' },
    {
      title: 'Provider response',
      text: responseText,
      status: awaiting ? 'current' : dispute.providerRespondedAt || decided ? 'done' : 'todo',
      badge: awaiting ? 'Now' : undefined,
    },
    {
      title: 'AskMico review',
      text: 'Usually within 2 working days',
      status: reviewing ? 'current' : decided ? 'done' : 'todo',
      badge: reviewing ? 'Now' : undefined,
    },
    {
      title: 'Decision',
      text: decided
        ? formatDayTime(dispute.resolvedAt)
        : 'Funds released, or refunded minus the provider’s transport fare',
      status: decided ? 'done' : 'todo',
    },
  ];
}

function Complaint({ dispute }) {
  const files = [...dispute.files, ...(dispute.evidence ?? []).flatMap((item) => item.files)];
  return (
    <Panel title="Your complaint">
      <DetailList
        items={[
          { label: 'Reason', value: dispute.reason },
          { label: 'Amount in escrow', value: formatCurrency(dispute.job.amount) },
        ]}
      />
      {dispute.description && <p className="text-ink">{dispute.description}</p>}
      {dispute.hasVoiceNote && <p className="text-sm text-muted">Voice note attached</p>}
      {files.length > 0 && (
        <ul aria-label="Files" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {files.map((file, index) => (
            <FileTile key={`${file.name}-${index}`} file={file} />
          ))}
        </ul>
      )}
    </Panel>
  );
}

const UPDATE_ICONS = {
  support: { icon: <ShieldCheck />, className: 'bg-primary-soft text-primary' },
  you: { icon: <Flag />, className: 'bg-warning-soft text-warning' },
  provider: { icon: <MessageCircle />, className: 'bg-success-soft text-success' },
};

function Updates({ updates }) {
  return (
    <Panel title="Case updates">
      <ul className="flex flex-col gap-3">
        {updates.map((update) => (
          <li
            key={update.id}
            className="flex gap-4 rounded-lg border border-border p-4 sm:items-center"
          >
            <span
              aria-hidden="true"
              className={cn(
                'flex size-11 shrink-0 items-center justify-center rounded-md *:size-5',
                UPDATE_ICONS[update.by].className,
              )}
            >
              {UPDATE_ICONS[update.by].icon}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p className="font-semibold text-ink">{update.title}</p>
              <p className="text-sm">{update.text}</p>
            </div>
            <span className="hidden shrink-0 text-sm text-muted sm:block">
              {formatWeekday(update.at)} {formatTime(update.at)}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function WithdrawModal({ dispute, onClose, onDone }) {
  const [state, setState] = useState({ busy: false, error: '' });
  const handleWithdraw = async () => {
    setState({ busy: true, error: '' });
    try {
      await withdrawDispute({ id: dispute.id });
      onDone();
    } catch (error) {
      setState({ busy: false, error: errorMessage(error) });
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      centered
      icon={<IconBadge icon={<X />} tone="danger" round />}
      title="Withdraw this dispute?"
    >
      <p className="text-center">
        The case closes and escrow carries on as normal. You can’t reopen it, but you can raise a
        new dispute if something else goes wrong.
      </p>
      {state.error && (
        <Alert variant="danger" title="That didn’t work">
          {state.error}
        </Alert>
      )}
      <div className="flex flex-col gap-3">
        <Button variant="danger" fullWidth loading={state.busy} onClick={handleWithdraw}>
          Withdraw dispute
        </Button>
        <Button variant="secondary" fullWidth disabled={state.busy} onClick={onClose}>
          Keep the dispute
        </Button>
      </div>
    </Modal>
  );
}

function Actions({ dispute, onChanged }) {
  const inputRef = useRef(null);
  const [withdrawing, setWithdrawing] = useState(false);
  const [state, setState] = useState({ uploading: false, error: '', added: 0 });
  const rules = useUploadRules('disputeFile');

  const handleFiles = async (event) => {
    const files = Array.from(event.target.files);
    event.target.value = '';
    if (!files.length) return;
    const invalid = files.map((file) => uploadError(file, rules)).find(Boolean);
    if (invalid) {
      setState({ uploading: false, error: invalid, added: 0 });
      return;
    }
    setState({ uploading: true, error: '', added: 0 });
    try {
      await addEvidence({ id: dispute.id, files });
      setState({ uploading: false, error: '', added: files.length });
      onChanged();
    } catch (error) {
      setState({ uploading: false, error: errorMessage(error), added: 0 });
    }
  };

  return (
    <Panel title="Actions">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={rules.contentTypes.join(',')}
        onChange={handleFiles}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />
      <Button
        variant="secondary"
        fullWidth
        leftIcon={<Upload />}
        loading={state.uploading}
        onClick={() => inputRef.current.click()}
      >
        Add more evidence
      </Button>
      {state.added > 0 && (
        <p role="status" className="text-sm text-success">
          {state.added} file{state.added === 1 ? '' : 's'} added to the case.
        </p>
      )}
      {state.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      <Button variant="ghost" leftIcon={<X />} onClick={() => setWithdrawing(true)}>
        Withdraw dispute
      </Button>
      {withdrawing && (
        <WithdrawModal
          dispute={dispute}
          onClose={() => setWithdrawing(false)}
          onDone={() => {
            setWithdrawing(false);
            onChanged();
          }}
        />
      )}
    </Panel>
  );
}

function Dispute({ dispute, reload }) {
  const { job } = dispute;
  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs
        items={[{ label: 'Disputes', to: ROUTES.disputes }, { label: `#${shortId(dispute.id)}` }]}
      />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl sm:text-h1">{job.service}</h1>
            <DisputeStatusPill dispute={dispute} variant="case" />
          </div>
          <p>
            Case #{shortId(dispute.id)} · opened {formatDay(dispute.openedAt)} with{' '}
            {job.provider.name}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <Button to={jobUrl(job.id)} variant="secondary" leftIcon={<BriefcaseBusiness />}>
            View project
          </Button>
          <TextLink to={jobChatUrl(job)} leftIcon={<MessageCircle />}>
            Message provider
          </TextLink>
        </div>
      </div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <Banner dispute={dispute} />
          <Panel title="Case progress">
            <Timeline steps={stepsOf(dispute)} />
          </Panel>
          <Complaint dispute={dispute} />
          <Updates updates={dispute.updates} />
        </div>
        <aside className="flex flex-col gap-5 lg:w-95">
          <ProjectPanel job={job} rows={['project', 'provider', 'booking', 'escrow']} held />
          {dispute.open && <Actions dispute={dispute} onChanged={reload} />}
          <Alert variant="info" title="Need help now?">
            Ask Mico or message support from this page at any time.
          </Alert>
        </aside>
      </div>
    </div>
  );
}

/** One dispute: progress, the complaint, updates, and evidence / withdraw while open. */
export default function DisputePage() {
  const { id } = useParams();
  const { data: dispute, error, reload } = useServiceData(getDispute, { id });

  if (error && !dispute) {
    return (
      <LoadError title="We couldn’t open this dispute" error={error}>
        <TextLink to={ROUTES.disputes}>Back to Disputes</TextLink>
      </LoadError>
    );
  }
  if (!dispute || dispute.id !== id) return <PageLoader />;
  return <Dispute dispute={dispute} reload={reload} />;
}
