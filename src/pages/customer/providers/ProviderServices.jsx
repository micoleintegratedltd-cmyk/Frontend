import { Card, DetailList } from '@/components/ui';
import { formatCurrency } from '@/utils/format';
import RequestCard from './RequestCard';

/** Services & prices tab (named but not designed). `preview` leaves out the request card. */
export default function ProviderServices({ provider, preview = false }) {
  return (
    <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
      <Card as="section" rounded="xl" className="flex min-w-0 flex-1 flex-col gap-4 p-5 sm:p-6">
        <h2 className="text-lead font-bold text-ink">Services & prices</h2>
        <DetailList
          items={provider.services.map(({ name, priceFrom }) => ({
            label: name,
            value: `From ${formatCurrency(priceFrom)}`,
          }))}
        />
        <p className="text-sm text-muted">
          Starting prices. You get the final quote after the site visit.
        </p>
      </Card>
      {!preview && (
        <aside className="xl:w-100">
          <RequestCard
            provider={provider}
            title="Do you want to request a service?"
            action="Request a service"
          />
        </aside>
      )}
    </div>
  );
}
