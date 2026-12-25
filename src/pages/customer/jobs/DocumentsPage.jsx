import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useSearchParams } from 'react-router';
import VoiceNotePlayer from '@/components/voice/VoiceNotePlayer';
import { Alert, Button, StatusPill, Tabs, TextLink } from '@/components/ui';
import { ROUTES } from '@/routes/paths';
import { getDocumentUrl } from '@/services/jobService';
import { formatShortDate } from '@/utils/format';
import { jobUrl } from '@/utils/jobLinks';
import JobGate from './JobGate';
import { JobBreadcrumbs, PhotoTile } from './JobParts';
import { errorMessage } from '@/utils/errors';

const TYPES = {
  receipt: { label: 'Receipt', tone: 'neutral', filter: 'receipts' },
  quote: { label: 'Quote', tone: 'neutral', filter: 'other' },
  call: { label: 'Call', tone: 'primary', filter: 'other' },
  message: { label: 'Message', tone: 'neutral', filter: 'messages' },
};

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'photos', label: 'Photos' },
  { value: 'receipts', label: 'Receipts' },
  { value: 'messages', label: 'Messages' },
  { value: 'other', label: 'Other files' },
];

const COLUMNS = [
  { label: 'File', className: 'flex-1' },
  { label: 'Type', className: 'w-32' },
  { label: 'Added by', className: 'w-36' },
  { label: 'Date', className: 'w-24' },
];

function FileRow({ job, file }) {
  const type = TYPES[file.type];
  const [state, setState] = useState({ busy: false, audio: null, error: '' });

  const open = async () => {
    setState({ busy: true, audio: null, error: '' });
    try {
      const { url } = await getDocumentUrl({ id: job.id, documentId: file.id });
      if (file.type === 'call') {
        setState({ busy: false, audio: url, error: '' });
        return;
      }
      const link = document.createElement('a');
      link.href = url;
      link.download = file.name;
      link.click();
      setState({ busy: false, audio: null, error: '' });
    } catch (error) {
      setState({ busy: false, audio: null, error: errorMessage(error) });
    }
  };

  return (
    <li className="flex flex-col gap-3 px-5 py-4 lg:px-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-4">
        <span className="flex min-w-0 flex-col lg:flex-1">
          <span className="truncate font-medium text-ink">{file.name}</span>
          <span className="text-sm text-muted">{file.size}</span>
        </span>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm lg:contents">
          <span className="lg:w-32">
            <StatusPill size="sm" tone={type.tone}>
              {type.label}
            </StatusPill>
          </span>
          <span className="text-ink lg:w-36 lg:text-base">{file.by}</span>
          <span className="text-ink lg:w-24 lg:text-base">{formatShortDate(file.at)}</span>
        </span>
        <Button
          variant="secondary"
          size="sm"
          loading={state.busy}
          onClick={open}
          className="self-start lg:w-28 lg:self-center"
        >
          {file.type === 'call' ? 'Play' : 'Download'}
        </Button>
      </div>
      {state.audio && (
        <VoiceNotePlayer url={state.audio} seconds={file.seconds} label="Call recording" />
      )}
      {state.error && (
        <Alert variant="danger" title="We couldn’t open this file">
          {state.error}
        </Alert>
      )}
    </li>
  );
}

function Documents({ job }) {
  const [params, setParams] = useSearchParams();
  const filter = FILTERS.some((item) => item.value === params.get('type'))
    ? params.get('type')
    : 'all';
  const photos = job.documents.filter((doc) => doc.type === 'photo');
  const files = job.documents.filter((doc) => doc.type !== 'photo');
  const showPhotos = ['all', 'photos'].includes(filter) ? photos : [];
  const showFiles =
    filter === 'all' ? files : files.filter((file) => TYPES[file.type].filter === filter);

  return (
    <div className="flex flex-col gap-6">
      <JobBreadcrumbs job={job} current="Documents & evidence" />
      <div className="flex flex-col gap-2 sm:mt-8">
        <h1 className="text-3xl sm:text-h1">Documents &amp; evidence</h1>
        <p>Everything shared on this job, stored securely for future reference.</p>
      </div>
      <Tabs
        label="Document types"
        tabs={FILTERS.map((item) =>
          item.value === 'all' ? { ...item, label: `All (${job.documents.length})` } : item,
        )}
        current={filter}
        onChange={(value) => setParams(value === 'all' ? {} : { type: value })}
      />
      {showPhotos.length > 0 && (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5" aria-label="Photos">
          {showPhotos.map((photo) => (
            <li key={photo.id} className="flex flex-col gap-1.5">
              <PhotoTile
                photo={{ ...photo, caption: photo.name }}
                className="aspect-video w-full rounded-lg"
              />
              <span className="font-medium text-ink">{photo.name}</span>
              <span className="text-sm text-muted">
                By {photo.by} · {formatShortDate(photo.at)}
              </span>
            </li>
          ))}
        </ul>
      )}
      {showFiles.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-border bg-white">
          <div
            aria-hidden="true"
            className="hidden gap-4 border-b border-border bg-surface px-6 py-4 text-label tracking-wider text-muted uppercase lg:flex"
          >
            {COLUMNS.map((column) => (
              <span key={column.label} className={column.className}>
                {column.label}
              </span>
            ))}
            <span className="w-28" />
          </div>
          <ul className="divide-y divide-border" aria-label="Files">
            {showFiles.map((file) => (
              <FileRow key={file.id} job={job} file={file} />
            ))}
          </ul>
        </div>
      )}
      {!showPhotos.length && !showFiles.length && (
        <p className="rounded-xl border border-border bg-white p-6">Nothing here yet.</p>
      )}
      <TextLink to={jobUrl(job.id)} leftIcon={<ArrowLeft />} className="self-start">
        Back to job
      </TextLink>
    </div>
  );
}

/** Documents & evidence: photos, receipts, the quote, call recordings and chats. */
export default function DocumentsPage() {
  return <JobGate>{(job) => <Documents job={job} />}</JobGate>;
}
