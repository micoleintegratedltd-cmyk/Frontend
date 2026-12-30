import { useEffect, useState } from 'react';
import { Clock, MessageCircle } from 'lucide-react';
import { generatePath, useParams } from 'react-router';
import { Columns, ProviderCard, RecordHeader } from '@/components/bookings/BookingParts';
import PageLoader from '@/components/layout/PageLoader';
import { Alert, Breadcrumbs, Button, LoadError, TextLink } from '@/components/ui';
import { QUOTE_STATUS } from '@/constants/quoteStatus';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getQuote } from '@/services/quoteService';
import { formatCurrency, formatDay, shortId } from '@/utils/format';
import { quotesUrl } from '@/utils/quoteLinks';
import QuoteActions, { RevisionActions } from './QuoteActions';
import { QuoteBreakdown, RevisedBreakdown } from './QuoteBreakdown';
import QuoteRejected from './QuoteRejected';

const POLL_MS = 3000;

function TotalBox({ label, amount, note }) {
  return (
    <div className="flex flex-col items-center gap-0.5 rounded-lg bg-surface p-4 text-center">
      <span className="text-sm text-muted">{label}</span>
      <span className="text-h1 text-ink">{formatCurrency(amount)}</span>
      {note && <span className="text-sm text-success">{note}</span>}
    </div>
  );
}

/** Title, intro and total for the initial quote or a later version of it. */
function quoteView(quote) {
  const { provider, version, total, previousTotal } = quote;
  if (version > 1) {
    const saving = previousTotal - total;
    return {
      title: `Revised quote from ${provider.shortName}`,
      intro: `Version ${version} · updated after your requested changes`,
      total: {
        label: 'New total',
        note: saving > 0 ? `You save ${formatCurrency(saving)}` : null,
      },
    };
  }
  return {
    title: `Initial quote from ${provider.name}`,
    intro: `${quote.service} · initial quote, before the site visit`,
    total: {
      label: 'Total · materials not included',
      note: quote.status === 'accepted' ? null : `Valid until ${formatDay(quote.expiresAt)}`,
    },
  };
}

/** The revised quote after the site visit. */
function RevisedAfterVisit({ quote, onRejected }) {
  const { provider, revision } = quote;
  const fee = formatCurrency(quote.transportFee);
  const refund = formatCurrency(quote.total - quote.transportFee);
  const note =
    quote.stage === 'revised' && revision.topUp
      ? `Accept to top up ${formatCurrency(revision.topUp)}. If you reject it, ${provider.shortName}’s ${fee} transport fare is paid from escrow and ${refund} is refunded.`
      : null;
  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs
        items={[{ label: 'Quotes', to: quotesUrl(quote) }, { label: `#${shortId(quote.id)}` }]}
      />
      <RecordHeader
        title={`Revised quote from ${provider.shortName}`}
        status={revision.status === 'accepted' ? QUOTE_STATUS.accepted : QUOTE_STATUS.revised}
      >
        Version {revision.version}
        {revision.visitedAt && ` · after the site visit on ${formatDay(revision.visitedAt)}`}
      </RecordHeader>
      <Columns
        aside={
          <>
            <TotalBox label="New total" amount={revision.total} note={note} />
            <RevisionActions quote={quote} onRejected={onRejected} />
            <Button
              to={generatePath(ROUTES.quoteChat, { id: quote.id })}
              variant="soft"
              fullWidth
              leftIcon={<MessageCircle />}
            >
              Message {provider.shortName}
            </Button>
          </>
        }
      >
        <Alert variant="violet" title={`${provider.shortName} found more work on the visit`}>
          {revision.note}
        </Alert>
        <RevisedBreakdown quote={quote} revision={revision} />
      </Columns>
    </div>
  );
}

/** Not designed: the provider hasn't sent the initial quote yet. */
function Requested({ quote }) {
  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs
        items={[{ label: 'Quotes', to: quotesUrl(quote) }, { label: `#${shortId(quote.id)}` }]}
      />
      <RecordHeader title={`Quote from ${quote.provider.name}`} status={QUOTE_STATUS.requested}>
        {quote.service}
      </RecordHeader>
      <Columns aside={<ProviderCard provider={quote.provider} />}>
        <Alert variant="info" icon={<Clock />} title="Waiting for the initial quote">
          {quote.provider.shortName} has your request and sends an initial quote soon. We’ll notify
          you.
        </Alert>
      </Columns>
    </div>
  );
}

/** The quote’s stage decides the screen. */
export default function QuotePage() {
  const { id } = useParams();
  const { data, error, loading, reload } = useServiceData(getQuote, { id });
  const [updated, setUpdated] = useState(null); // after rejecting
  const quote = updated?.id === id ? updated : data;
  const waiting =
    quote?.status === 'requested' || ['visit', 'revised'].includes(quote?.stage ?? '');

  useEffect(() => {
    if (!waiting) return undefined;
    const timer = setInterval(reload, POLL_MS);
    return () => clearInterval(timer);
  }, [waiting, reload]);

  if (error) {
    return (
      <LoadError title="We couldn’t open this quote" error={error}>
        <TextLink to={ROUTES.dashboard}>Back to home</TextLink>
      </LoadError>
    );
  }
  if (!quote || (loading && quote.id !== id)) return <PageLoader />;

  const handleRejected = (next) => {
    setUpdated(next);
    window.scrollTo(0, 0);
  };

  if (quote.status === 'requested') return <Requested quote={quote} />;
  if (quote.stage === 'rejected' || quote.stage === 'closed') {
    return <QuoteRejected quote={quote} />;
  }
  if (quote.revision && quote.stage !== 'work') {
    return <RevisedAfterVisit quote={quote} onRejected={handleRejected} />;
  }

  const { provider } = quote;
  const revised = quote.version > 1;
  const view = quoteView(quote);

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs
        items={[{ label: 'Quotes', to: quotesUrl(quote) }, { label: `#${shortId(quote.id)}` }]}
      />
      <RecordHeader title={view.title} status={QUOTE_STATUS[quote.status]}>
        {view.intro}
      </RecordHeader>
      <Columns
        aside={
          <>
            <TotalBox amount={quote.total} {...view.total} />
            <QuoteActions quote={quote} onRejected={handleRejected} />
            {!revised && <ProviderCard provider={provider} />}
            <Button
              to={generatePath(ROUTES.quoteChat, { id })}
              variant="soft"
              fullWidth
              leftIcon={<MessageCircle />}
            >
              Message {provider.shortName}
            </Button>
          </>
        }
      >
        {quote.stage === 'refunded' && (
          <Alert variant="info" title="Full refund">
            {provider.shortName} didn’t visit, so your {formatCurrency(quote.total)} is refunded in
            full.
          </Alert>
        )}
        {revised ? (
          <>
            <Alert variant="violet" title={`${provider.shortName} updated the quote`}>
              {quote.changeNote}
            </Alert>
            <RevisedBreakdown quote={quote} />
          </>
        ) : (
          <QuoteBreakdown quote={quote} />
        )}
      </Columns>
    </div>
  );
}
