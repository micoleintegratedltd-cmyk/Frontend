import { generatePath, useParams, useSearchParams } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import { Alert, Breadcrumbs, LoadError, Tabs, TextLink } from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getProvider } from '@/services/providerService';
import { lastResultsUrl } from '@/utils/searchParams';
import ProviderHeader from './ProviderHeader';
import ProviderOverview from './ProviderOverview';
import ProviderReviews from './ProviderReviews';
import ProviderServices from './ProviderServices';

const TABS = [
  { value: 'overview', label: 'Overview' },
  { value: 'reviews', label: 'Reviews & portfolio' },
  { value: 'services', label: 'Services & prices' },
];

/** `id`, `load` and `preview` let a provider app show its own page. */
export default function ProviderProfilePage({ id: pageId, load = getProvider, preview }) {
  const routeParams = useParams();
  const id = pageId ?? routeParams.id;
  const [params, setParams] = useSearchParams();
  const { data: provider, error, loading } = useServiceData(load, { id });
  const tab = TABS.find(({ value }) => value === params.get('tab')) ?? TABS[0];
  const isOverview = tab.value === 'overview';

  if (error) {
    return (
      <LoadError title="We couldn’t open this profile" error={error}>
        <TextLink to={lastResultsUrl()}>Back to results</TextLink>
      </LoadError>
    );
  }
  if (!provider || (loading && provider.id !== id)) return <PageLoader />;

  const results = preview
    ? { label: preview.backLabel, to: preview.backTo }
    : { label: 'Search results', to: lastResultsUrl() };
  const breadcrumbs = isOverview
    ? [results, { label: provider.name }]
    : [
        results,
        {
          label: provider.name,
          to: preview ? preview.backTo : generatePath(ROUTES.providerProfile, { id }),
        },
        { label: tab.label },
      ];

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs items={breadcrumbs} />
      {preview && (
        <Alert variant="info" title="This is how customers see your page">
          Customers find it in search and open it from their results. Edit your page to change what
          they see.
        </Alert>
      )}
      {/* Only the overview design has the header card; keep it mounted so "Saved" isn't lost. */}
      <div className={isOverview ? 'flex flex-col gap-6' : 'hidden'}>
        <ProviderHeader key={provider.id} provider={provider} preview={Boolean(preview)} />
      </div>
      {!isOverview && <h1 className="sr-only">{`${provider.name}: ${tab.label}`}</h1>}
      <Tabs
        label="Profile sections"
        tabs={TABS}
        current={tab.value}
        onChange={(value) => setParams(value === 'overview' ? {} : { tab: value })}
      />
      {isOverview && <ProviderOverview provider={provider} preview={Boolean(preview)} />}
      {tab.value === 'reviews' && <ProviderReviews key={provider.id} provider={provider} />}
      {tab.value === 'services' && (
        <ProviderServices provider={provider} preview={Boolean(preview)} />
      )}
    </div>
  );
}
