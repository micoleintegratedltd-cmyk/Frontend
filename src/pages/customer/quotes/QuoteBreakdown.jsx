import { CircleAlert, ShoppingCart, Store } from 'lucide-react';
import { generatePath } from 'react-router';
import { BookingCard } from '@/components/bookings/BookingParts';
import { Alert, Button, DetailList, Divider } from '@/components/ui';
import { ROUTES } from '@/routes/paths';
import { formatCurrency } from '@/utils/format';

const toItem = (line) => ({
  label: line.detail ? `${line.label} · ${line.detail}` : line.label,
  value: line.removed ? 'Removed' : formatCurrency(line.amount),
});

const highlighted = (amount) => <span className="text-primary">{formatCurrency(amount)}</span>;

/** "workmanship, transport and disposal": what the total covers. */
const coveredBy = (work) =>
  new Intl.ListFormat('en-GB').format(
    work.filter((line) => !line.removed).map((line) => line.label.split(' ')[0].toLowerCase()),
  );

/** The materials the customer buys, numbered, with where to get them. */
function MaterialsList({ quote }) {
  const { materials, provider, total, id } = quote;
  const materialsUrl = generatePath(ROUTES.quoteMaterials, { id });
  return (
    <BookingCard title={`Materials required (${materials.length})`}>
      <ol className="flex flex-col gap-4">
        {materials.map((material, index) => (
          <li key={material.id} className="flex items-center gap-4">
            <span className="w-4 text-muted">{index + 1}.</span>
            <span className="flex flex-col">
              <span className="font-semibold text-ink">{material.label}</span>
              <span className="text-sm text-muted">
                {[material.detail, `Qty ${material.qty}`].filter(Boolean).join(' · ')}
              </span>
            </span>
          </li>
        ))}
      </ol>
      <Divider />
      <Alert
        variant="info"
        icon={<CircleAlert />}
        title={`Materials are not included in your ${formatCurrency(total)} total`}
      >
        <span className="flex flex-col gap-4">
          <span>
            Buy them from verified vendors on the AskMico Vendor Marketplace, or get them yourself
            from any shop. Either way, have them ready for {provider.shortName} on the work day.
          </span>
          <span className="flex flex-wrap gap-3">
            <Button to={materialsUrl} size="sm" leftIcon={<Store />}>
              Proceed to Vendor Marketplace
            </Button>
            <Button to={materialsUrl} size="sm" variant="secondary" leftIcon={<ShoppingCart />}>
              Buy elsewhere
            </Button>
          </span>
        </span>
      </Alert>
    </BookingCard>
  );
}

/** Initial quote: materials to buy, then workmanship and expenses, then the total. */
export function QuoteBreakdown({ quote }) {
  return (
    <>
      <MaterialsList quote={quote} />
      <BookingCard title="Workmanship and other expenses">
        <DetailList items={quote.work.map(toItem)} />
      </BookingCard>
      <BookingCard>
        <p className="flex items-start justify-between gap-4 font-semibold text-ink">
          <span className="min-w-0">Total ({coveredBy(quote.work)})</span>
          <span className="text-lead font-bold">{highlighted(quote.total)}</span>
        </p>
        <DetailList
          items={[
            { label: 'Site visit', value: 'You book it after paying' },
            { label: 'Payment', value: 'Into escrow after you accept' },
          ]}
        />
      </BookingCard>
    </>
  );
}

/** "+1 angle valve" for the materials a revised quote adds. */
const addedMaterials = (materials) =>
  materials.length
    ? materials.map((item) => `+${item.qty} ${item.label.toLowerCase()}`).join(', ')
    : 'No change';

/** A later version of the quote: the old and new totals. */
export function RevisedBreakdown({ quote, revision }) {
  const version = revision ?? quote;
  return (
    <BookingCard title="Revised quote">
      <DetailList
        items={[
          {
            label: 'Materials (you buy)',
            value: revision ? addedMaterials(revision.materials) : 'Not included',
          },
          ...version.work.map(toItem),
        ]}
      />
      <Divider />
      <DetailList
        items={[
          { label: 'Was', value: formatCurrency(version.previousTotal) },
          { label: 'New total', value: highlighted(version.total), strong: true },
        ]}
      />
    </BookingCard>
  );
}
