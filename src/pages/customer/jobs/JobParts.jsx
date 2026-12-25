import { ArrowRight, MessageCircle, Smartphone } from 'lucide-react';
import TaskProgress from '@/components/jobs/TaskProgress';
import ProviderSummary from '@/components/providers/ProviderSummary';
import {
  AppImage,
  Breadcrumbs,
  Button,
  Card,
  DetailList,
  StatusPill,
  TextLink,
  Timeline,
} from '@/components/ui';
import { ROUTES } from '@/routes/paths';
import { cn } from '@/utils/cn';
import {
  formatCurrency,
  formatDayHour,
  formatShortDate,
  formatTime,
  shortId,
} from '@/utils/format';
import { jobCallUrl, jobChatUrl, jobUrl } from '@/utils/jobLinks';

/** White card with a title, used for every panel on the job pages. */
export function Panel({ title, action, className, children }) {
  return (
    <Card as="section" rounded="xl" className={cn('flex flex-col gap-4 p-5 sm:p-6', className)}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lead font-bold text-ink">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </Card>
  );
}

/** "My projects › #JB-80211 › …" */
export function JobBreadcrumbs({ job, current }) {
  return (
    <Breadcrumbs
      items={[
        { label: 'My projects', to: ROUTES.myProjects },
        { label: `#${shortId(job.id)}`, to: current ? jobUrl(job.id) : undefined },
        ...(current ? [{ label: current }] : []),
      ]}
    />
  );
}

/** Photo placeholder tile with its caption for screen readers. */
export function PhotoTile({ photo, className }) {
  return (
    <AppImage
      src={photo.url}
      alt={photo.caption}
      className={className ?? 'h-21 w-30 shrink-0 rounded-md'}
    />
  );
}

function stepsOf(job) {
  const { shortName } = job.provider;
  const inProgress = {
    upcoming: {
      status: 'todo',
      text: `${shortName} starts on ${formatDayHour(job.workAt, ' · ')}`,
    },
    'in-progress': {
      status: 'current',
      badge: 'Now',
      text: `${shortName} arrived ${formatTime(job.startedAt)} and started work`,
    },
    'change-requested': { status: 'current', badge: 'Now', text: job.change?.timeline },
    'top-up-due': {
      status: 'current',
      badge: 'Now',
      text: `Paused until you top up ${formatCurrency(job.change?.extra ?? 0)}`,
    },
    stopped: { status: 'current', text: 'Stopped. AskMico is reviewing the change' },
  }[job.status] ?? { status: 'done', text: `${shortName} finished at ${formatTime(job.doneAt)}` };
  const completed = {
    'awaiting-confirmation': {
      status: 'current',
      badge: 'Now',
      text: `${shortName} marked it done. Confirm to release the funds`,
    },
    completed: {
      status: 'done',
      text: `You confirmed on ${formatShortDate(job.confirmedAt ?? job.doneAt)}`,
    },
    refunded: { status: 'done', text: 'Refunded after a dispute' },
  }[job.status] ?? { status: 'todo', text: 'You’ll confirm once the job is done' };

  return [
    {
      title: 'Requested',
      status: 'done',
      text: `You requested a service · ${formatShortDate(job.requestedAt)}`,
    },
    {
      title: 'Visit, quote and payment',
      status: 'done',
      text: `Site visit and quote on ${formatShortDate(job.visitedAt)}, then paid into escrow`,
    },
    { title: 'Assigned', status: 'done', text: `${job.assignee} assigned` },
    { title: 'In progress', ...inProgress },
    { title: 'Completed', ...completed },
  ];
}

/** Requested → … → Completed. */
export function JobStatusCard({ job }) {
  return (
    <Panel title="Job status">
      <Timeline steps={stepsOf(job)} />
    </Panel>
  );
}

const TASK_PILLS = {
  done: { label: 'Done', tone: 'success' },
  now: { label: 'Now', tone: 'primary' },
  paused: { label: 'Paused', tone: 'primary' },
  todo: { label: 'To do', tone: 'neutral' },
};

function taskNote(task) {
  if (task.status === 'done') return `Done · ${formatTime(task.doneAt)}`;
  if (task.status === 'paused') return 'Paused · change requested';
  return TASK_PILLS[task.status].label;
}

/** The provider's own steps and how many are ticked. */
export function TaskList({ job }) {
  const { shortName } = job.provider;
  const done = job.tasks.filter((task) => task.status === 'done').length;
  return (
    <Panel title={`${shortName}’s task list`}>
      <p className="-mt-2 text-sm text-muted">
        {shortName} set these steps before starting. Progress comes from their ticks.
      </p>
      <TaskProgress done={done} total={job.tasks.length} />
      <ul className="flex flex-col divide-y divide-border">
        {job.tasks.map((task) => (
          <li key={task.id} className="flex items-center justify-between gap-4 py-4 last:pb-0">
            <span className="flex flex-col">
              <span className="font-medium text-ink">{task.label}</span>
              <span className="text-sm text-muted">{taskNote(task)}</span>
            </span>
            <StatusPill size="sm" tone={TASK_PILLS[task.status].tone}>
              {TASK_PILLS[task.status].label}
            </StatusPill>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** Notes and photos the provider shared while working. */
export function ProgressUpdates({ job }) {
  return (
    <Panel
      title="Progress updates"
      action={
        <TextLink to={jobUrl(job.id, ROUTES.jobDocuments)} rightIcon={<ArrowRight />}>
          All documents
        </TextLink>
      }
    >
      {job.updates.length ? (
        <ul className="flex flex-col gap-3">
          {job.updates.map((update) => (
            <li key={update.id} className="flex flex-col gap-3 rounded-lg bg-surface p-4">
              <p className="flex justify-between gap-4">
                <span className="font-medium text-ink">
                  {job.provider.shortName} · {update.text}
                </span>
                <span className="shrink-0 text-sm text-muted">{formatTime(update.at)}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {update.photos.map((photo) => (
                  <PhotoTile key={photo.caption} photo={photo} />
                ))}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">
          No updates yet. Notes and photos {job.provider.shortName} shares from site appear here.
        </p>
      )}
    </Panel>
  );
}

/** Provider with Chat and Call. */
export function ProviderPanel({ job }) {
  return (
    <Panel title="Provider">
      <ProviderSummary provider={job.provider} />
      <div className="grid grid-cols-2 gap-3">
        <Button to={jobChatUrl(job)} variant="secondary" leftIcon={<MessageCircle />}>
          Chat
        </Button>
        <Button to={jobCallUrl(job)} variant="secondary" leftIcon={<Smartphone />}>
          Call
        </Button>
      </div>
    </Panel>
  );
}

function paymentPill(job) {
  const amount = formatCurrency(job.amount);
  const pill = {
    held: { tone: 'success', label: `${amount} in escrow` },
    'top-up-due': { tone: 'warning', label: 'Top-up due' },
    'refund-pending': { tone: 'warning', label: 'Refund pending' },
    released: { tone: 'neutral', label: `${amount} released` },
    refunded: { tone: 'neutral', label: `${formatCurrency(job.refunded ?? 0)} refunded` },
  }[job.payment];
  return (
    <StatusPill size="sm" tone={pill.tone}>
      {pill.label}
    </StatusPill>
  );
}

/** Service, schedule, location and payment. */
export function DetailsPanel({ job }) {
  return (
    <Panel title="Details">
      <DetailList
        items={[
          { label: 'Service', value: job.service },
          { label: 'Schedule', value: formatDayHour(job.workAt, ' · ') },
          { label: 'Location', value: job.location },
          { label: 'Payment', value: paymentPill(job) },
        ]}
      />
    </Panel>
  );
}
