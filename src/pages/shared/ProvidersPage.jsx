import { useState } from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router';
import SectionHeading from '@/components/landing/SectionHeading';
import PublicLayout from '@/components/layout/PublicLayout';
import ProviderCard from '@/components/marketplace/ProviderCard';
import { Alert, Button, Chip, Spinner } from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getFeaturedProviders } from '@/services/landingService';
import { cn } from '@/utils/cn';

const KINDS = [
  { value: 'all', label: 'All providers' },
  { value: 'artisan', label: 'Individual artisans' },
  { value: 'sole-business', label: 'Sole businesses' },
  { value: 'agency', label: 'Agencies' },
];

const whiteButton =
  'inline-flex h-13 items-center rounded-md bg-white px-5 text-control font-semibold text-ink transition-colors hover:bg-primary-soft';

export default function ProvidersPage() {
  const [filters, setFilters] = useState({
    kind: 'all',
    verifiedOnly: true,
    availableToday: false,
  });
  const { data, loading, error } = useServiceData(getFeaturedProviders, filters);
  const setFilter = (changes) => setFilters((current) => ({ ...current, ...changes }));

  return (
    <PublicLayout className="px-5 pt-10 pb-16 sm:px-10 sm:pt-12">
      <div className="mx-auto flex w-full max-w-312 flex-col gap-8">
        <SectionHeading
          as="h1"
          size="headline"
          eyebrow={`Top rated near ${data?.area ?? 'you'}`}
          title="Featured providers"
          intro="Verified artisans, sole businesses and agencies with great reviews."
          action={
            <Button to={ROUTES.home} variant="secondary" leftIcon={<ArrowLeft />}>
              Back to home
            </Button>
          }
        />

        <div className="-mx-5 -mt-2 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {KINDS.map((kind) => (
            <Chip
              key={kind.value}
              selected={filters.kind === kind.value}
              onClick={() => setFilter({ kind: kind.value })}
            >
              {kind.label}
            </Chip>
          ))}
          <Chip
            selected={filters.verifiedOnly}
            onClick={() => setFilter({ verifiedOnly: !filters.verifiedOnly })}
          >
            Verified only
          </Chip>
          <Chip
            selected={filters.availableToday}
            onClick={() => setFilter({ availableToday: !filters.availableToday })}
          >
            Available today
          </Chip>
        </div>

        {error && (
          <Alert variant="danger" title="We couldn’t load providers">
            {error.message}
          </Alert>
        )}
        {!data && !error && (
          <div className="flex justify-center py-20 text-primary">
            <Spinner size="lg" />
          </div>
        )}
        {data && data.providers.length === 0 && (
          <p className="text-lead">No providers match these filters. Try removing one.</p>
        )}
        {data && (
          <ul
            aria-busy={loading}
            className={cn(
              'grid gap-x-5.5 gap-y-8.5 sm:grid-cols-2 lg:grid-cols-4',
              loading && 'opacity-60',
            )}
          >
            {data.providers.map((provider) => (
              <li key={provider.id}>
                <ProviderCard provider={provider} to={ROUTES.login} />
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-col gap-5 rounded-xl bg-linear-90 from-navy to-primary px-6 py-6 sm:flex-row sm:items-center sm:px-9">
          <ShieldCheck className="size-7 shrink-0 text-white" aria-hidden="true" />
          <div className="flex flex-1 flex-col gap-1">
            <h2 className="text-lg font-bold text-white">See full profiles, reviews and prices</h2>
            <p className="text-control text-white/80">
              Log in or create a free account to view a provider and request a service.
            </p>
          </div>
          <div className="flex gap-4">
            <Link to={ROUTES.login} className={whiteButton}>
              Log in
            </Link>
            <Link to={ROUTES.signup} className={whiteButton}>
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
