import { CalendarDays, CircleCheck, Hammer, ShieldCheck } from 'lucide-react';
import { generatePath, useSearchParams } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import { Button, LoadError, StatusPill, Tabs, TextLink } from '@/components/ui';
import { JOB_FILTERS, JOB_PAYMENT, JOB_STATUS } from '@/constants/jobStatus';
import { PROJECT_STATUS } from '@/constants/projectStatus';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getMyProjects } from '@/services/jobService';
import {
  formatCurrency,
  formatDayHour,
  formatHour,
  formatShortDate,
  formatWeekday,
  shortId,
} from '@/utils/format';
import { jobUrl } from '@/utils/jobLinks';
import StatCard from '@/components/dashboard/StatCard';

const COLUMNS = [
  { label: 'Project', className: 'w-36 xl:w-44' },
  { label: 'Provider', className: 'flex-1' },
  { label: 'Schedule', className: 'w-40' },
  { label: 'Payment', className: 'w-40' },
  { label: 'Status', className: 'w-48' },
];

const statusOf = (row) =>
  row.kind === 'job' || row.status === 'quote-accepted'
    ? (JOB_STATUS[row.status] ?? { label: 'Quote accepted', tone: 'neutral' })
    : PROJECT_STATUS[row.status];

const groupOf = (row) => row.group ?? JOB_STATUS[row.status]?.group ?? null;

function scheduleOf({ schedule }) {
  if (!schedule) return '—';
  if (schedule.type === 'completed') return `Completed ${formatShortDate(schedule.at)}`;
  return formatDayHour(schedule.at);
}

function actionOf(row) {
  if (row.payment === 'due') {
    return { label: 'Pay now', to: generatePath(ROUTES.quotePay, { id: row.quoteId }) };
  }
  const to = row.kind === 'job' ? jobUrl(row.id) : generatePath(ROUTES.project, { id: row.id });
  return { label: 'View project', to };
}

function Row({ row }) {
  const status = statusOf(row);
  const payment = JOB_PAYMENT[row.payment];
  const action = actionOf(row);
  return (
    <li className="flex flex-col gap-3 px-5 py-5 lg:flex-row lg:items-center lg:gap-4 lg:px-6">
      <div className="flex flex-col lg:w-36 xl:w-44">
        <span className="font-semibold text-ink">{row.title}</span>
        <span className="text-sm text-muted">
          #{shortId(row.ref)} · {row.area}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:contents">
        <span className="flex min-w-0 flex-col lg:flex-1">
          <span className="text-sm text-muted lg:sr-only">Provider</span>
          <span className="text-ink">{row.provider ?? 'Not chosen yet'}</span>
        </span>
        <span className="flex flex-col lg:w-40">
          <span className="text-sm text-muted lg:sr-only">Schedule</span>
          <span className="text-ink">{scheduleOf(row)}</span>
        </span>
        <span className="flex flex-col items-start gap-1 lg:w-40">
          <span className="text-sm text-muted lg:sr-only">Payment</span>
          <StatusPill size="sm" tone={payment.tone}>
            {payment.label}
          </StatusPill>
        </span>
        <span className="flex flex-col items-start gap-1 lg:w-48">
          <span className="text-sm text-muted lg:sr-only">Status</span>
          <StatusPill size="sm" tone={status.tone}>
            {status.label}
          </StatusPill>
        </span>
      </div>
      <Button
        to={action.to}
        variant="secondary"
        size="sm"
        className="self-start lg:w-32 lg:self-center"
      >
        {action.label}
      </Button>
    </li>
  );
}

function Stats({ stats }) {
  const { inProgress, upcoming, awaiting, escrow } = stats;
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <StatCard
        icon={<Hammer />}
        label="In progress"
        value={inProgress.count}
        note={inProgress.onSite ? `${inProgress.onSite} is on site` : 'Nobody on site now'}
      />
      <StatCard
        icon={<CalendarDays />}
        label="Upcoming"
        value={upcoming.count}
        note={
          upcoming.next
            ? `Next: ${formatWeekday(upcoming.next)} ${formatHour(upcoming.next)}`
            : 'Nothing booked'
        }
      />
      <StatCard
        icon={<CircleCheck />}
        label="Awaiting your confirmation"
        value={awaiting.count}
        note="Mark complete to release funds"
      />
      <StatCard
        icon={<ShieldCheck />}
        label="In escrow"
        value={formatCurrency(escrow.amount)}
        note={`Across ${escrow.jobs} job${escrow.jobs === 1 ? '' : 's'}`}
      />
    </div>
  );
}

/** My projects: every project and job, with status filters (?filter=). */
export default function MyProjectsPage() {
  const [params, setParams] = useSearchParams();
  const { data, error } = useServiceData(getMyProjects);
  const filter = JOB_FILTERS.some((item) => item.value === params.get('filter'))
    ? params.get('filter')
    : 'all';

  if (error) {
    return (
      <LoadError title="We couldn’t load your projects" error={error}>
        <TextLink to={ROUTES.dashboard}>Back to home</TextLink>
      </LoadError>
    );
  }
  if (!data) return <PageLoader />;

  const rows = filter === 'all' ? data.rows : data.rows.filter((row) => groupOf(row) === filter);
  const current = JOB_FILTERS.find((item) => item.value === filter);

  return (
    <div className="flex flex-col gap-6 pt-2 sm:pt-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl sm:text-h1">My projects</h1>
        <p>
          Every project in one place. Open a project to see its quotes, booking, payments and any
          dispute.
        </p>
      </div>
      <Stats stats={data.stats} />
      <Tabs
        label="Filter projects"
        tabs={JOB_FILTERS}
        current={filter}
        onChange={(value) => setParams(value === 'all' ? {} : { filter: value })}
      />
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
          <span className="w-32" />
        </div>
        {rows.length ? (
          <ul className="divide-y divide-border" aria-label="Projects">
            {rows.map((row) => (
              <Row key={row.id} row={row} />
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-start gap-3 p-6">
            <p>Nothing {current.label.toLowerCase()} right now.</p>
            <Button variant="secondary" size="sm" onClick={() => setParams({})}>
              See all projects
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
