import { useState } from 'react';
import { ArrowRight, Clock, Mic, X } from 'lucide-react';
import { Link } from 'react-router';
import ProviderTile from '@/components/marketplace/ProviderTile';
import PageLoader from '@/components/layout/PageLoader';
import ServiceSearch from '@/components/search/ServiceSearch';
import VoiceSearchModal from '@/components/search/VoiceSearchModal';
import { Alert, Card, LoadError, TextLink } from '@/components/ui';
import { CATEGORY_ICONS, DEFAULT_CATEGORY_ICON } from '@/constants/categories';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getDiscover, removeRecentSearch } from '@/services/searchService';
import { searchUrl } from '@/utils/searchParams';
import { errorMessage } from '@/utils/errors';

function VoiceStrip({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full cursor-pointer items-center gap-3 rounded-lg bg-primary-soft p-3.5 text-left transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-white">
        <Mic className="size-4.5" aria-hidden="true" />
      </span>
      <span className="flex flex-col">
        <span className="font-bold text-primary">Search with your voice</span>
        <span className="text-label font-normal">
          Try “I need an electrician to fix my inverter today”
        </span>
      </span>
    </button>
  );
}

function PopularCategories({ categories }) {
  return (
    <section className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-ink">Popular categories</h2>
        <TextLink to={ROUTES.discoverCategories} rightIcon={<ArrowRight />}>
          All categories
        </TextLink>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
        {categories.map(({ id, label }) => (
          <li key={id}>
            <Link
              to={searchUrl({ category: id })}
              className="flex h-full flex-col items-center gap-3 rounded-lg border border-border bg-white px-1 py-4.5 text-center text-sm font-semibold text-ink transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span className="flex size-10.5 items-center justify-center rounded-md bg-primary-soft text-primary *:size-5.5">
                {CATEGORY_ICONS[id] ?? DEFAULT_CATEGORY_ICON}
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function RecentSearches({ searches, onRemove }) {
  return (
    <Card as="section" rounded="xl" className="flex flex-col gap-3 p-5 sm:p-6">
      <h2 className="text-lead font-bold text-ink">Recent searches</h2>
      {searches.length === 0 && <p className="text-muted">Your searches will show here.</p>}
      <ul className="flex flex-col gap-1">
        {searches.map(({ label, query }) => (
          <li key={query} className="flex items-center gap-2">
            <Link
              to={searchUrl({ q: query })}
              className="flex h-10 min-w-0 flex-1 items-center gap-2.5 text-ink hover:text-primary"
            >
              <Clock className="size-4.5 shrink-0 text-muted" aria-hidden="true" />
              <span className="truncate">{label}</span>
            </Link>
            <button
              type="button"
              onClick={() => onRemove(query)}
              aria-label={`Remove ${label}`}
              className="-mr-2 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted hover:bg-surface hover:text-ink"
            >
              <X className="size-4" />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function DiscoverPage() {
  const { data, error, reload } = useServiceData(getDiscover);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [removeError, setRemoveError] = useState('');

  if (!data) {
    return error ? <LoadError title="We couldn’t load services" error={error} /> : <PageLoader />;
  }

  const handleRemove = async (query) => {
    setRemoveError('');
    try {
      await removeRecentSearch(query);
      reload();
    } catch (requestError) {
      setRemoveError(errorMessage(requestError));
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:mt-6">
        <h1 className="text-3xl">Find a service</h1>
        <p>Search, speak, or browse popular categories near you.</p>
      </div>
      <ServiceSearch location={data.location} onVoice={() => setVoiceOpen(true)} />
      <VoiceStrip onClick={() => setVoiceOpen(true)} />
      <PopularCategories categories={data.popularCategories} />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-5">
        <Card as="section" rounded="xl" className="flex flex-col gap-5 p-5 sm:p-6 xl:col-span-3">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lead font-bold text-ink">Nearby services</h2>
            <TextLink to={searchUrl()} rightIcon={<ArrowRight />}>
              See results
            </TextLink>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {data.nearby.map((provider) => (
              <ProviderTile key={provider.id} provider={provider} />
            ))}
          </div>
        </Card>
        <div className="flex flex-col gap-3 xl:col-span-2">
          <RecentSearches searches={data.recentSearches} onRemove={handleRemove} />
          {removeError && (
            <Alert variant="danger" title="We couldn’t remove that search">
              {removeError}
            </Alert>
          )}
        </div>
      </div>

      <VoiceSearchModal open={voiceOpen} onClose={() => setVoiceOpen(false)} />
    </div>
  );
}
