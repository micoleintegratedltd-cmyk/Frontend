import { useState } from 'react';
import { CircleHelp, LayoutGrid, Pencil } from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import {
  Button,
  Card,
  Chip,
  DetailList,
  LoadError,
  StatusPill,
  Tabs,
  TextLink,
} from '@/components/ui';
import { isOpenProject, PROJECT_STATUS } from '@/constants/projectStatus';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getProject } from '@/services/projectService';
import { compareUrl } from '@/utils/compare';
import { projectToDraft, saveProjectDraft } from '@/utils/projectDraftStorage';
import { attachmentSummary, dateTimeSummary } from '@/utils/projectSummary';
import BetterMatchPanel from './BetterMatchPanel';
import BookingTab from './BookingTab';
import DisputesTab from './DisputesTab';
import MessagesTab from './MessagesTab';
import PaymentsTab from './PaymentsTab';
import ProvidersTable from './ProvidersTable';
import QuotesTab from './QuotesTab';

const SORTS = [
  { value: 'best', label: 'Best match' },
  { value: 'nearest', label: 'Nearest' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'earliest', label: 'Earliest available' },
];

const TABS = ['providers', 'quotes', 'details', 'messages', 'booking', 'payments', 'disputes'];
const TAB_LABELS = {
  quotes: 'Quotes',
  details: 'Project details',
  messages: 'Messages',
  booking: 'Booking',
  payments: 'Payments',
  disputes: 'Disputes',
};

function ProvidersTab({ project, sort, onSort, onFindMore }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2.5">
          {SORTS.map((option) => (
            <Chip
              key={option.value}
              selected={sort === option.value}
              onClick={() => onSort(option.value)}
            >
              {option.label}
            </Chip>
          ))}
        </div>
        <TextLink
          to={compareUrl(project.providers.map((provider) => provider.id))}
          leftIcon={<LayoutGrid />}
        >
          Compare providers
        </TextLink>
      </div>
      <ProvidersTable providers={project.providers} />
      {!project.requestedFrom && isOpenProject(project) && (
        <Card rounded="xl" className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <CircleHelp className="size-5 shrink-0 text-muted" aria-hidden="true" />
          <p className="flex-1 font-medium text-ink">
            None of these {project.providers.length} work for you? We’ll send your project to{' '}
            {project.matchCount} new providers.
          </p>
          <Button variant="secondary" onClick={onFindMore} className="shrink-0">
            Get {project.matchCount} new matches
          </Button>
        </Card>
      )}
    </div>
  );
}

function DetailsTab({ project }) {
  return (
    <Card rounded="xl" className="flex max-w-180 flex-col gap-5 p-6">
      <DetailList
        items={[
          { label: 'Category', value: project.categoryLabel },
          { label: 'Description', value: project.description },
          { label: 'Address', value: project.area },
          { label: 'Date & time', value: dateTimeSummary(project.date, project.timeLabel) },
          { label: 'Attachments', value: attachmentSummary(project.attachments) },
        ]}
      />
    </Card>
  );
}

/** Project with its interested providers, or the better-match panel when none are left. */
export default function ProjectPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [findingMore, setFindingMore] = useState(false);
  const sort = params.get('sort') ?? 'best';
  const tab = TABS.includes(params.get('tab')) ? params.get('tab') : 'providers';
  const { data: project, error, loading, reload } = useServiceData(getProject, { id, sort });

  const setParam = (key, value) =>
    setParams((current) => {
      const next = new URLSearchParams(current);
      next.set(key, value);
      return next;
    });

  if (error && !project) {
    return (
      <LoadError title="We couldn’t open this project" error={error}>
        <TextLink to={ROUTES.dashboard}>Back to home</TextLink>
      </LoadError>
    );
  }
  if (!project || (loading && project.id !== id)) return <PageLoader />;

  const status = PROJECT_STATUS[project.status];
  const open = isOpenProject(project);
  const noProviders = project.providers.length === 0 && tab === 'providers' && open;

  // Nobody suitable (or "Get 4 new matches"): the panel replaces the whole page.
  if (noProviders || findingMore) {
    return (
      <BetterMatchPanel
        project={project}
        onBack={noProviders ? null : () => setFindingMore(false)}
        onRematched={() => {
          setFindingMore(false);
          reload();
        }}
      />
    );
  }

  const handleEdit = () => {
    saveProjectDraft(projectToDraft(project));
    navigate(ROUTES.projectNew);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl">{project.title}</h1>
            <StatusPill tone={status.tone}>{status.label}</StatusPill>
          </div>
          <p>
            Posted {project.postedAgo} · {project.categoryLabel} · {project.area} · Sent to{' '}
            {project.requestedFrom ?? `your ${project.matchCount} best matches`}
          </p>
        </div>
        {open && (
          <Button
            variant="secondary"
            leftIcon={<Pencil />}
            onClick={handleEdit}
            className="shrink-0"
          >
            Edit project
          </Button>
        )}
      </div>

      <Tabs
        label="Project sections"
        tabs={TABS.map((value) => ({
          value,
          label:
            value === 'providers'
              ? `Interested providers · ${project.providers.length}`
              : TAB_LABELS[value],
        }))}
        current={tab}
        onChange={(next) => setParam('tab', next)}
      />

      {tab === 'providers' && (
        <ProvidersTab
          project={project}
          sort={sort}
          onSort={(next) => setParam('sort', next)}
          onFindMore={() => setFindingMore(true)}
        />
      )}
      {tab === 'quotes' && (
        <QuotesTab
          filter={params.get('status') ?? 'all'}
          onFilter={(next) => setParam('status', next)}
        />
      )}
      {tab === 'details' && <DetailsTab project={project} />}
      {tab === 'booking' && (
        <BookingTab projectId={project.id} onSeeProviders={() => setParam('tab', 'providers')} />
      )}
      {tab === 'payments' && (
        <PaymentsTab projectId={project.id} onSeeQuotes={() => setParam('tab', 'quotes')} />
      )}
      {tab === 'disputes' && <DisputesTab projectId={project.id} />}
      {tab === 'messages' && (
        <MessagesTab projectId={project.id} onSeeProviders={() => setParam('tab', 'providers')} />
      )}
    </div>
  );
}
