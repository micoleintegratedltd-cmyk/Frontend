import { generatePath, useParams } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import ProviderSummary from '@/components/providers/ProviderSummary';
import { Breadcrumbs, Card, DetailList, LoadError, TextLink } from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getRequestOptions } from '@/services/requestService';
import { formatCurrency } from '@/utils/format';
import { lastResultsUrl } from '@/utils/searchParams';
import RequestForm from './RequestForm';

function SendingTo({ provider }) {
  return (
    <Card as="section" rounded="xl" className="flex flex-col gap-4 p-5 sm:p-6">
      <h2 className="text-lead font-bold text-ink">Sending to</h2>
      <ProviderSummary provider={provider} />
      <DetailList
        items={[
          {
            label: 'Typical reply',
            value: provider.repliesIn?.replace(/min$/, 'minutes') ?? 'Not known yet',
          },
          { label: 'Starting price', value: formatCurrency(provider.priceFrom) },
        ]}
      />
    </Card>
  );
}

export default function RequestServicePage() {
  const { id } = useParams();
  const { data: options, error, loading } = useServiceData(getRequestOptions, { providerId: id });

  if (error) {
    return (
      <LoadError title="We couldn’t open this form" error={error}>
        <TextLink to={ROUTES.discover}>Find services</TextLink>
      </LoadError>
    );
  }
  if (!options || loading) return <PageLoader />;

  const { provider } = options;
  return (
    <div className="flex flex-col">
      <Breadcrumbs
        items={[
          { label: 'Search results', to: lastResultsUrl() },
          { label: provider.name, to: generatePath(ROUTES.providerProfile, { id }) },
          { label: 'Request a service' },
        ]}
      />
      <div className="mt-8 flex flex-col gap-2 sm:mt-15">
        <h1 className="text-3xl">Request a service</h1>
        <p>
          {provider.shortName} accepts your request and sends an initial quote. You book the site
          visit after you accept it. Typing or voice both work.
        </p>
      </div>
      <div className="mt-7 flex flex-col gap-5 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1">
          <RequestForm key={id} options={options} />
        </div>
        <aside className="lg:w-95">
          <SendingTo provider={provider} />
        </aside>
      </div>
    </div>
  );
}
