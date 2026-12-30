import { generatePath, Link } from 'react-router';
import { Button } from '@/components/ui';
import { ROUTES } from '@/routes/paths';
import { formatDay, formatHour } from '@/utils/format';

const COLUMNS = [
  { label: 'Provider', className: 'w-34' },
  { label: 'Quote', className: 'w-28' },
  { label: 'Trust', className: 'w-38' },
  { label: 'Site visit', className: 'w-41' },
  { label: 'Approach', className: 'flex-1' },
];

const ROW_ACTIONS = {
  booking: { label: 'View booking', route: ROUTES.booking, key: 'bookingId' },
  book: { label: 'Book visit', route: ROUTES.quoteVisit, key: 'quoteId' },
  quote: { label: 'View quote', route: ROUTES.quote, key: 'quoteId' },
  profile: { label: 'View profile', route: ROUTES.providerProfile, key: 'id' },
};

/** The next step with this provider: the booked visit, booking it, the quote or the profile. */
function RowAction({ provider }) {
  const action = ROW_ACTIONS[provider.action] ?? ROW_ACTIONS.profile;
  return (
    <Button
      to={generatePath(action.route, { id: provider[action.key] })}
      variant="secondary"
      size="sm"
      className="self-start lg:self-center"
    >
      {action.label}
    </Button>
  );
}

function ProviderRow({ provider }) {
  return (
    <li className="flex flex-col gap-3 px-5 py-5 lg:flex-row lg:items-center lg:gap-4 lg:px-6">
      <div className="flex flex-col lg:w-34">
        <Link
          to={generatePath(ROUTES.providerProfile, { id: provider.id })}
          className="font-semibold text-ink hover:text-primary"
        >
          {provider.name}
        </Link>
        <span className="text-sm text-muted">
          {provider.kind} · {provider.distanceKm.toFixed(1)} km
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:contents">
        <span className="flex flex-col lg:w-28">
          <span className="text-sm text-muted lg:sr-only">Quote</span>
          <span className="font-bold text-ink">{provider.quote}</span>
        </span>
        <span className="flex flex-col lg:w-38">
          <span className="font-semibold text-ink">
            ★ {provider.rating} · {provider.jobs} jobs
          </span>
          <span className="text-sm text-muted">{provider.trust}</span>
        </span>
        <span className="flex flex-col lg:w-41">
          <span className="text-sm text-muted lg:sr-only">Site visit</span>
          <span className="text-ink">{`${formatDay(provider.visitAt)}, ${formatHour(provider.visitAt)}`}</span>
        </span>
      </div>
      <div className="flex min-w-0 flex-col lg:flex-1">
        <span className="font-semibold text-ink">{provider.approach}</span>
        <span className="text-sm text-muted">{provider.approachDetail}</span>
      </div>
      <RowAction provider={provider} />
    </li>
  );
}

/** Interested providers: a table on large screens, stacked rows below lg. */
export default function ProvidersTable({ providers }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-white">
      <div
        aria-hidden="true"
        className="hidden gap-4 border-b border-border bg-surface px-6 py-4 text-label tracking-wider text-muted uppercase lg:flex"
      >
        {COLUMNS.map((column) => (
          <span key={column.label} className={column.className}>
            {column.label}
          </span>
        ))}
        <span className="w-32" />
      </div>
      <ul className="divide-y divide-border" aria-label="Interested providers">
        {providers.map((provider) => (
          <ProviderRow key={provider.id} provider={provider} />
        ))}
      </ul>
    </div>
  );
}
