import { Flag } from 'lucide-react';
import { generatePath, useSearchParams } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import { Alert, Breadcrumbs, Button, Card, LoadError, Tabs, TextLink } from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getDisputes } from '@/services/disputeService';
import { formatDay, shortId } from '@/utils/format';
import { DisputeStatusPill, DisputeSteps } from './DisputeParts';

const HOW_DISPUTES_WORK = [
  ['You raise it', 'Pick the project and tell us what went wrong'],
  ['Provider responds', 'They have 24 hours to reply or fix it'],
  ['AskMico reviews', 'Our team checks both sides and the evidence'],
  ['Decision', 'Escrow is released, or refunded minus the provider’s transport fare'],
];

const VERB = {
  refunded: 'resolved',
  released: 'resolved',
  closed: 'closed',
  withdrawn: 'withdrawn',
};

function whenOf(dispute) {
  if (dispute.open) return ['opened', dispute.openedAt];
  return [VERB[dispute.status], dispute.withdrawnAt ?? dispute.resolvedAt];
}

function Row({ dispute }) {
  const [verb, at] = whenOf(dispute);
  return (
    <li className="flex flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
      <span className="font-semibold text-ink sm:w-28">#{shortId(dispute.id)}</span>
      <span className="flex min-w-0 flex-col sm:flex-1">
        <span className="font-semibold text-ink">{dispute.job.service}</span>
        <span className="text-sm text-muted">
          {dispute.job.provider.name} · {verb} {formatDay(at)}
        </span>
      </span>
      <span className="flex sm:w-48">
        <DisputeStatusPill dispute={dispute} size="sm" />
      </span>
      <Button
        to={generatePath(ROUTES.dispute, { id: dispute.id })}
        variant="secondary"
        size="sm"
        className="self-start sm:w-24 sm:self-center"
      >
        {dispute.open ? 'Track' : 'View'}
      </Button>
    </li>
  );
}

function DisputeList({ disputes, tab }) {
  if (!disputes.length) {
    return (
      <Card rounded="xl" className="p-6">
        <p className="font-semibold text-ink">
          {tab === 'open' ? 'No open disputes' : 'No disputes yet'}
        </p>
        <p className="mt-1 text-sm text-muted">
          If something goes wrong on a project, raise a dispute and your money stays in escrow until
          it’s resolved.
        </p>
      </Card>
    );
  }
  return (
    <Card rounded="xl" className="overflow-hidden">
      <div
        aria-hidden="true"
        className="hidden border-b border-border px-6 py-3 text-overline text-muted uppercase sm:flex sm:gap-4"
      >
        <span className="w-28">Case</span>
        <span className="flex-1">Project</span>
        <span className="w-48">Status</span>
        <span className="w-24" />
      </div>
      <ul aria-label="Disputes" className="divide-y divide-border">
        {disputes.map((dispute) => (
          <Row key={dispute.id} dispute={dispute} />
        ))}
      </ul>
    </Card>
  );
}

/** Disputes: open and resolved cases (?tab=open | resolved | all). */
export default function DisputesPage() {
  const [params, setParams] = useSearchParams();
  const { data: disputes, error } = useServiceData(getDisputes);
  const tab = ['open', 'resolved', 'all'].includes(params.get('tab')) ? params.get('tab') : 'open';

  if (error && !disputes) {
    return (
      <LoadError title="We couldn’t load your disputes" error={error}>
        <TextLink to={ROUTES.dashboard}>Back to Home</TextLink>
      </LoadError>
    );
  }
  if (!disputes) return <PageLoader />;

  const open = disputes.filter((dispute) => dispute.open);
  const resolved = disputes.filter((dispute) => !dispute.open);
  const shown = { open, resolved, all: disputes }[tab];

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs items={[{ label: 'Home', to: ROUTES.dashboard }, { label: 'Disputes' }]} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl sm:text-h1">Disputes</h1>
          <p>
            Every dispute is tied to one of your projects. Your money stays in escrow until it’s
            resolved.
          </p>
        </div>
        <Button to={ROUTES.disputeNew} leftIcon={<Flag />} className="self-start sm:self-auto">
          Raise a dispute
        </Button>
      </div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <Tabs
            label="Dispute status"
            tabs={[
              { value: 'open', label: `Open (${open.length})` },
              { value: 'resolved', label: `Resolved (${resolved.length})` },
              { value: 'all', label: 'All' },
            ]}
            current={tab}
            onChange={(value) => setParams({ tab: value }, { replace: true })}
          />
          <DisputeList disputes={shown} tab={tab} />
        </div>
        <aside className="flex flex-col gap-5 lg:w-95">
          <DisputeSteps title="How disputes work" steps={HOW_DISPUTES_WORK} />
          <Alert variant="info" title="Your money is safe">
            Funds for a disputed project stay in escrow until the case is closed.
          </Alert>
        </aside>
      </div>
    </div>
  );
}
