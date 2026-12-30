import { generatePath } from 'react-router';
import { Button, LoadError, Spinner, StatusPill, Tabs } from '@/components/ui';
import { isOpenQuote, QUOTE_FILTERS, QUOTE_STATUS } from '@/constants/quoteStatus';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getQuotes } from '@/services/quoteService';
import { formatCurrency, formatExpiry } from '@/utils/format';

/** The row's button: the chat while negotiating, the next step once accepted, else the quote. */
function actionFor({ id, status, stage, bookingId }) {
  if (status === 'accepted') {
    if (stage === 'book-visit') {
      return { label: 'Book visit', to: generatePath(ROUTES.quoteVisit, { id }) };
    }
    if (['visit', 'revised', 'closed'].includes(stage)) {
      return { label: 'View booking', to: generatePath(ROUTES.booking, { id: bookingId }) };
    }
  }
  if (status === 'negotiating') {
    return { label: 'Open chat', to: generatePath(ROUTES.quoteChat, { id }) };
  }
  if (status === 'changes-requested') {
    return { label: 'View request', to: generatePath(ROUTES.quoteChangesSent, { id }) };
  }
  if (status === 'requested') {
    return { label: 'View request', to: generatePath(ROUTES.quote, { id }) };
  }
  return { label: 'View quote', to: generatePath(ROUTES.quote, { id }) };
}

function QuoteRow({ quote }) {
  const status = QUOTE_STATUS[quote.status];
  const action = actionFor(quote);
  const expires = isOpenQuote(quote) ? formatExpiry(quote.expiresAt) : '—';

  return (
    <li className="flex flex-col gap-3 p-5 lg:flex-row lg:items-center lg:gap-4 lg:px-6 lg:py-4.5">
      <div className="flex flex-col lg:w-44">
        <span className="font-semibold text-ink">{quote.provider.name}</span>
        <span className="text-sm text-muted">{quote.provider.type}</span>
      </div>
      <dl className="grid grid-cols-3 gap-3 text-ink lg:contents">
        <div className="min-w-0 lg:flex-1">
          <dt className="text-sm text-muted lg:sr-only">Project</dt>
          <dd>{quote.service}</dd>
        </div>
        <div className="lg:w-30">
          <dt className="text-sm text-muted lg:sr-only">Amount</dt>
          <dd className="font-bold">{quote.total ? formatCurrency(quote.total) : '—'}</dd>
        </div>
        <div className="lg:w-32">
          <dt className="text-sm text-muted lg:sr-only">Expires</dt>
          <dd>{expires}</dd>
        </div>
      </dl>
      <div className="flex items-center justify-between gap-3 lg:contents">
        <span className="lg:w-42">
          <StatusPill size="sm" tone={status.tone}>
            {status.label}
          </StatusPill>
        </span>
        <span className="lg:w-38">
          <Button to={action.to} variant="secondary" size="sm">
            {action.label}
          </Button>
        </span>
      </div>
    </li>
  );
}

/** All quotes, with a filter per stage. Lists every project's quotes, as designed. */
export default function QuotesTab({ filter, onFilter }) {
  const { data: quotes, error } = useServiceData(getQuotes);

  if (error) {
    return <LoadError title="We couldn’t load your quotes" error={error} />;
  }
  if (!quotes) {
    return (
      <div className="flex justify-center py-10 text-primary">
        <Spinner size="lg" label="Loading quotes" />
      </div>
    );
  }

  const current = QUOTE_FILTERS.find((item) => item.value === filter) ?? QUOTE_FILTERS[0];
  const shown = current.statuses
    ? quotes.filter((quote) => current.statuses.includes(quote.status))
    : quotes;

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-extrabold tracking-tight text-ink">All quotes</h2>
        <p>Every quote belongs to a project. Open a project to compare and accept its quotes.</p>
      </div>
      <Tabs
        label="Quote status"
        tabs={QUOTE_FILTERS.map(({ value, label }) => ({
          value,
          label: value === 'all' ? `${label} (${quotes.length})` : label,
        }))}
        current={current.value}
        onChange={onFilter}
      />
      <div className="overflow-hidden rounded-xl border border-border bg-white">
        <div
          aria-hidden="true"
          className="hidden gap-4 border-b border-border bg-surface px-6 py-3 text-label tracking-wider text-muted uppercase lg:flex"
        >
          <span className="w-44">Provider</span>
          <span className="flex-1">Project</span>
          <span className="w-30">Amount</span>
          <span className="w-32">Expires</span>
          <span className="w-42">Status</span>
          <span className="w-38" />
        </div>
        {shown.length === 0 ? (
          <p className="p-6 text-muted">No quotes here right now.</p>
        ) : (
          <ul className="divide-y divide-border" aria-label="Quotes">
            {shown.map((quote) => (
              <QuoteRow key={quote.id} quote={quote} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
