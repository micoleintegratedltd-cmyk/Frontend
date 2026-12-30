import { useState } from 'react';
import { generatePath, useNavigate } from 'react-router';
import { Alert, Button } from '@/components/ui';
import { ROUTES } from '@/routes/paths';
import { acceptQuote, acceptRevision } from '@/services/quoteService';
import { formatCurrency } from '@/utils/format';
import RejectQuoteModal from './RejectQuoteModal';
import { errorMessage } from '@/utils/errors';

/** The second button: "View your request" while the provider works on the changes. */
function changesLink({ id, changesRequested, again }) {
  if (changesRequested) {
    return { label: 'View your request', to: generatePath(ROUTES.quoteChangesSent, { id }) };
  }
  return {
    label: again ? 'Request more changes' : 'Request changes',
    to: generatePath(ROUTES.quoteChanges, { id }),
  };
}

/** After the quote is accepted: the one next step for its stage. */
function nextStep(quote) {
  const path = (route, id = quote.id) => generatePath(route, { id });
  switch (quote.stage) {
    case 'payment':
      return {
        label: quote.paymentStatus ? 'View payment' : 'Continue to payment',
        to: path(ROUTES.quotePay),
      };
    case 'book-visit':
      return { label: 'Book the site visit', to: path(ROUTES.quoteVisit) };
    case 'visit':
      return { label: 'View booking', to: path(ROUTES.booking, quote.bookingId) };
    case 'top-up':
      return {
        label: `Continue to top-up of ${formatCurrency(quote.revision.topUp)}`,
        to: path(ROUTES.quoteTopUp),
      };
    case 'work':
      return { label: 'View payment', to: path(ROUTES.quotePayDone) };
    default:
      return null;
  }
}

/** Accept, ask for changes or reject; once accepted, the next step. */
export default function QuoteActions({ quote, onRejected }) {
  const navigate = useNavigate();
  const [state, setState] = useState({ accepting: false, error: '' });
  const [rejecting, setRejecting] = useState(false);

  if (quote.status === 'accepted') {
    const next = nextStep(quote);
    return next ? (
      <Button to={next.to} fullWidth>
        {next.label}
      </Button>
    ) : null;
  }

  const changes = changesLink({
    id: quote.id,
    changesRequested: quote.status === 'changes-requested',
    again: quote.version > 1,
  });

  const handleAccept = async () => {
    setState({ accepting: true, error: '' });
    try {
      await acceptQuote(quote.id);
      navigate(generatePath(ROUTES.quotePay, { id: quote.id }));
    } catch (error) {
      setState({ accepting: false, error: errorMessage(error) });
    }
  };

  return (
    <>
      {state.error && (
        <Alert variant="danger" title="We couldn’t accept this quote">
          {state.error}
        </Alert>
      )}
      <Button fullWidth loading={state.accepting} onClick={handleAccept}>
        Accept quote
      </Button>
      <Button to={changes.to} variant="secondary" fullWidth>
        {changes.label}
      </Button>
      <Button variant="danger-soft" fullWidth onClick={() => setRejecting(true)}>
        Reject quote
      </Button>
      <RejectQuoteModal
        open={rejecting}
        quote={quote}
        onRejected={onRejected}
        onClose={() => setRejecting(false)}
      />
    </>
  );
}

/** Accept and top up (then pay the difference), ask for more changes, or reject. */
export function RevisionActions({ quote, onRejected }) {
  const navigate = useNavigate();
  const [state, setState] = useState({ accepting: false, error: '' });
  const [rejecting, setRejecting] = useState(false);
  const { revision } = quote;
  const topUpUrl = generatePath(ROUTES.quoteTopUp, { id: quote.id });

  if (quote.stage === 'top-up') {
    return (
      <Button to={topUpUrl} fullWidth>
        Continue to top-up of {formatCurrency(revision.topUp)}
      </Button>
    );
  }
  if (quote.stage !== 'revised') return null;

  const changes = changesLink({
    id: quote.id,
    changesRequested: revision.status === 'changes-requested',
    again: true,
  });

  const handleAccept = async () => {
    setState({ accepting: true, error: '' });
    try {
      const accepted = await acceptRevision(quote.id);
      navigate(
        accepted.stage === 'top-up'
          ? topUpUrl
          : generatePath(ROUTES.quotePayDone, { id: quote.id }),
      );
    } catch (error) {
      setState({ accepting: false, error: errorMessage(error) });
    }
  };

  return (
    <>
      {state.error && (
        <Alert variant="danger" title="We couldn’t accept this quote">
          {state.error}
        </Alert>
      )}
      {revision.status === 'pending' && (
        <Button fullWidth loading={state.accepting} onClick={handleAccept}>
          {revision.topUp
            ? `Accept and top up ${formatCurrency(revision.topUp)}`
            : 'Accept revised quote'}
        </Button>
      )}
      <Button to={changes.to} variant="secondary" fullWidth>
        {changes.label}
      </Button>
      {revision.status === 'pending' && (
        <Button variant="danger-soft" fullWidth onClick={() => setRejecting(true)}>
          Reject quote
        </Button>
      )}
      <RejectQuoteModal
        open={rejecting}
        quote={quote}
        revised
        onRejected={onRejected}
        onClose={() => setRejecting(false)}
      />
    </>
  );
}
