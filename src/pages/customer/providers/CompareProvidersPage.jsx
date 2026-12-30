import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { generatePath, Link, useNavigate, useSearchParams } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import RequestServiceButton from '@/components/providers/RequestServiceButton';
import { Breadcrumbs, Button, Card, LoadError, StatusPill } from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { compareProviders } from '@/services/providerService';
import { COMPARE_LIMIT, compareUrl } from '@/utils/compare';
import { formatHour, formatCurrency, formatWeekday } from '@/utils/format';
import { lastResultsUrl } from '@/utils/searchParams';
import AddProviderModal from './AddProviderModal';

const ROWS = [
  { label: 'Provider type', value: (provider) => provider.type },
  {
    label: 'Verification',
    value: (provider) => (
      <StatusPill size="sm" tone="success">
        {provider.verificationLabel}
      </StatusPill>
    ),
  },
  { label: 'Rating', value: (provider) => `★ ${provider.rating} (${provider.reviewCount})` },
  { label: 'Completed jobs', value: (provider) => provider.jobs.toLocaleString() },
  { label: 'Starting price', value: (provider) => formatCurrency(provider.priceFrom) },
  {
    label: 'Response rate',
    value: (provider) =>
      provider.responseRate == null
        ? 'Not enough jobs yet'
        : [`${provider.responseRate}%`, provider.repliesIn].filter(Boolean).join(' · '),
  },
  {
    label: 'Next available',
    value: ({ nextAvailable }) =>
      nextAvailable ? `${formatWeekday(nextAvailable)}, ${formatHour(nextAvailable)}` : '—',
  },
  { label: 'Payment', value: (provider) => provider.payment },
];

const labelCell =
  'sticky left-0 w-32 bg-white px-4 py-4 text-left font-semibold text-ink sm:w-54 sm:px-6';

function CompareTable({ providers, onRemove }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-white">
      <table className="w-full table-fixed text-ink">
        <thead>
          <tr className="bg-surface">
            <td className="sticky left-0 w-32 bg-surface sm:w-54" />
            {providers.map((provider) => (
              <th key={provider.id} scope="col" className="w-50 py-2 pr-4 text-left">
                <span className="flex items-center gap-1 text-overline text-muted uppercase">
                  <Link
                    to={generatePath(ROUTES.providerProfile, { id: provider.id })}
                    className="hover:text-primary"
                  >
                    {provider.name}
                  </Link>
                  <button
                    type="button"
                    onClick={() => onRemove(provider.id)}
                    aria-label={`Remove ${provider.name}`}
                    className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-xs hover:bg-border hover:text-ink"
                  >
                    <X className="size-3.5" />
                  </button>
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.label} className="border-t border-border">
              <th scope="row" className={labelCell}>
                {row.label}
              </th>
              {providers.map((provider) => (
                <td key={provider.id} className="py-4 pr-4">
                  {row.value(provider)}
                </td>
              ))}
            </tr>
          ))}
          <tr className="border-t border-border">
            <td className={labelCell} />
            {providers.map((provider) => (
              <td key={provider.id} className="py-4 pr-4">
                <RequestServiceButton provider={provider} variant="secondary" size="sm" />
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/** Compare providers side by side; the providers are in the URL (?ids=a,b,c). */
export default function CompareProvidersPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [adding, setAdding] = useState(false);
  const ids = [...new Set((params.get('ids') ?? '').split(',').filter(Boolean))].slice(
    0,
    COMPARE_LIMIT,
  );
  const { data, error } = useServiceData(compareProviders, { ids });
  const full = data?.providers.length >= COMPARE_LIMIT;

  // Replace, so Back leaves the comparison instead of undoing each change.
  const setIds = (next) => navigate(compareUrl(next), { replace: true });

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs
        items={[{ label: 'Search results', to: lastResultsUrl() }, { label: 'Compare' }]}
      />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl">Compare providers</h1>
          <p>Side by side on price, trust and availability.</p>
        </div>
        <Button
          variant="secondary"
          leftIcon={<Plus />}
          disabled={!data || full}
          title={full ? `You can compare up to ${COMPARE_LIMIT} providers` : undefined}
          onClick={() => setAdding(true)}
        >
          Add provider
        </Button>
      </div>
      {error && <LoadError title="We couldn’t compare these providers" error={error} />}
      {!data && !error && <PageLoader />}
      {data?.providers.length === 0 && (
        <Card rounded="xl" className="p-6">
          <h2 className="text-lead font-bold text-ink">No providers to compare yet</h2>
          <p className="mt-1">Add a provider to see them side by side.</p>
        </Card>
      )}
      {data?.providers.length > 0 && (
        <CompareTable
          providers={data.providers}
          onRemove={(id) => setIds(data.providers.map((item) => item.id).filter((i) => i !== id))}
        />
      )}
      <AddProviderModal
        open={adding}
        suggestions={data?.suggestions ?? []}
        onClose={() => setAdding(false)}
        onAdd={(id) => {
          setAdding(false);
          setIds([...data.providers.map((item) => item.id), id]);
        }}
      />
    </div>
  );
}
