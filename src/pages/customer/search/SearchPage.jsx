import { useEffect, useState } from 'react';
import { CircleQuestionMark, Filter } from 'lucide-react';
import { useSearchParams } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import ProviderTile from '@/components/marketplace/ProviderTile';
import ServiceSearch from '@/components/search/ServiceSearch';
import VoiceSearchModal from '@/components/search/VoiceSearchModal';
import { Breadcrumbs, Button, Card, LoadError, Select, StatusPill } from '@/components/ui';
import { RESULT_LIMIT, SORT_OPTIONS } from '@/constants/searchFilters';
import { useCustomer } from '@/hooks/useCustomer';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { searchProviders } from '@/services/searchService';
import { cn } from '@/utils/cn';
import { filterSummary, readFilters, rememberResults, writeFilters } from '@/utils/searchParams';
import FiltersPanel from './FiltersPanel';

const SORTS = SORT_OPTIONS.map(({ value, label }) => ({ value, label: `Sort: ${label}` }));

function resultsTitle({ providers, category, location }, query) {
  if (!providers.length) return `No matches near ${location}`;
  if (providers.length === 1) return `Top match near ${location}`;
  const noun = category?.noun ?? (query ? `matches for “${query}”` : 'providers');
  return `Top ${providers.length} ${noun} near ${location}`;
}

/** Title, active filters, Filters and Sort. */
function ResultsToolbar({ title, pills, sort, onSort, onFilters }) {
  return (
    <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="text-xl font-bold tracking-normal">{title}</h1>
        {pills.map((pill) => (
          <StatusPill key={pill} dot={false}>
            {pill}
          </StatusPill>
        ))}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2.5">
        <Button variant="secondary" leftIcon={<Filter />} onClick={onFilters}>
          {pills.length ? `Filters (${pills.length})` : 'Filters'}
        </Button>
        <Select
          aria-label="Sort providers"
          options={SORTS}
          value={sort}
          onChange={(event) => onSort(event.target.value)}
          className="min-w-48 flex-1"
        />
      </div>
    </div>
  );
}

function NotTheRightFit({ empty, onFilters }) {
  const { startProject } = useCustomer();
  return (
    <Card
      rounded="xl"
      className="flex flex-col gap-4 p-5 text-ink md:flex-row md:items-center md:py-4"
    >
      <p className="flex flex-1 items-center gap-4">
        <CircleQuestionMark className="size-5 shrink-0 text-muted" aria-hidden="true" />
        {empty
          ? 'No providers fit this search. Change your filters or post a project.'
          : `We show the ${RESULT_LIMIT} best matches for your search. Not the right fit? Change your filters or post a project.`}
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
        <Button variant="secondary" onClick={onFilters}>
          Modify filters
        </Button>
        <Button onClick={() => startProject()}>Post a project</Button>
      </div>
    </Card>
  );
}

/** Search results; ?panel=filters opens the filters. All state lives in the URL. */
export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const [voiceOpen, setVoiceOpen] = useState(false);

  const query = params.get('q') ?? '';
  const category = params.get('category') ?? '';
  const sort = SORT_OPTIONS.some(({ value }) => value === params.get('sort'))
    ? params.get('sort')
    : 'best';
  const filters = readFilters(params);
  const showFilters = params.get('panel') === 'filters';

  const { data, loading, error } = useServiceData(searchProviders, {
    q: query,
    category,
    sort,
    ...filters,
  });

  const resultsParams = new URLSearchParams(params);
  resultsParams.delete('panel');
  const resultsUrl = `${ROUTES.search}?${resultsParams}`;
  useEffect(() => rememberResults(resultsUrl), [resultsUrl]);

  const openFilters = () => {
    const next = new URLSearchParams(params);
    next.set('panel', 'filters');
    setParams(next);
    window.scrollTo(0, 0);
  };
  const changeSort = (value) => {
    const next = new URLSearchParams(params);
    next.set('sort', value);
    setParams(next);
  };

  if (showFilters) {
    // Apply / Cancel replace the filters entry, so Back returns to the previous results.
    const close = (next) => {
      setParams(next, { replace: true });
      window.scrollTo(0, 0);
    };
    return (
      <FiltersPanel
        filters={filters}
        resultsUrl={resultsUrl}
        onApply={(draft) => close(writeFilters(resultsParams, draft))}
        onCancel={() => close(resultsParams)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="mb-1">
        <Breadcrumbs
          items={[
            { label: 'Find services', to: ROUTES.discover },
            { label: data?.category?.label ?? 'Search results' },
          ]}
        />
      </div>
      <ServiceSearch
        query={query || data?.category?.label}
        location={data?.location}
        onVoice={() => setVoiceOpen(true)}
      />
      {error && <LoadError title="We couldn’t load providers" error={error} />}
      {!data && !error && <PageLoader />}
      {data && !error && (
        <div
          aria-busy={loading}
          className={cn('flex flex-col gap-6 transition-opacity', loading && 'opacity-50')}
        >
          <ResultsToolbar
            title={resultsTitle(data, query)}
            pills={filterSummary(filters)}
            sort={sort}
            onSort={changeSort}
            onFilters={openFilters}
          />
          {data.providers.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {data.providers.map((provider) => (
                <ProviderTile key={provider.id} provider={provider} />
              ))}
            </div>
          )}
          <NotTheRightFit empty={!data.providers.length} onFilters={openFilters} />
        </div>
      )}
      <VoiceSearchModal open={voiceOpen} onClose={() => setVoiceOpen(false)} />
    </div>
  );
}
