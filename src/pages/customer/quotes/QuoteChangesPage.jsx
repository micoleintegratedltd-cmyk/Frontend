import { useState } from 'react';
import { CircleAlert } from 'lucide-react';
import { generatePath, Navigate, useNavigate, useParams } from 'react-router';
import { BookingCard, Columns, RecordHeader } from '@/components/bookings/BookingParts';
import PageLoader from '@/components/layout/PageLoader';
import {
  Alert,
  Breadcrumbs,
  Button,
  Checkbox,
  LoadError,
  Textarea,
  TextLink,
} from '@/components/ui';
import VoiceTypingButton from '@/components/voice/VoiceTypingButton';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getQuote, requestChanges } from '@/services/quoteService';
import { formatCurrency, shortId } from '@/utils/format';
import { quotesUrl, quoteUrl } from '@/utils/quoteLinks';
import { hasErrors } from '@/utils/validation';
import { openVersion } from './openVersion';
import { errorMessage } from '@/utils/errors';

const MATERIALS = { id: 'materials', label: 'Materials list' };

/** Lines the provider can change: workmanship first, then the materials list, then expenses. */
function reviewableLines(work) {
  const [workmanship, ...expenses] = work;
  return [workmanship, MATERIALS, ...expenses].filter((line) => !line.fixed && !line.removed);
}

function ChangesForm({ quote, work }) {
  const { id, provider } = quote;
  const navigate = useNavigate();
  const [lineIds, setLineIds] = useState([]);
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ sending: false, error: '' });

  const toggle = (lineId) => {
    setLineIds((current) =>
      current.includes(lineId) ? current.filter((item) => item !== lineId) : [...current, lineId],
    );
    setErrors((current) => ({ ...current, lines: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {
      lines: lineIds.length ? '' : 'Tick at least one line',
      note: note.trim() ? '' : `Tell ${provider.shortName} what you’d like changed`,
    };
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setState({ sending: true, error: '' });
    try {
      await requestChanges({ id, lineIds, note: note.trim() });
      navigate(generatePath(ROUTES.quoteChangesSent, { id }), { replace: true });
    } catch (error) {
      setState({ sending: false, error: errorMessage(error) });
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit}>
      <Columns
        aside={
          <>
            <Alert variant="info" icon={<CircleAlert />} tinted>
              {provider.shortName} will review your changes and send a revised quote.
            </Alert>
            {state.error && (
              <Alert variant="danger" title="We couldn’t send your changes">
                {state.error}
              </Alert>
            )}
            <Button type="submit" fullWidth loading={state.sending}>
              Send to {provider.shortName}
            </Button>
            <Button to={quoteUrl(quote)} variant="secondary" fullWidth>
              Cancel
            </Button>
          </>
        }
      >
        <BookingCard title="Lines to review">
          <ul className="flex flex-col">
            {reviewableLines(work).map((line, index) => (
              <li key={line.id} className="flex items-center gap-3">
                <Checkbox
                  id={`line-${line.id}`}
                  tone="success"
                  checked={lineIds.includes(line.id)}
                  onChange={() => toggle(line.id)}
                  aria-label={line.label}
                  error={Boolean(errors.lines)}
                />
                <label
                  htmlFor={`line-${line.id}`}
                  className={`flex-1 cursor-pointer py-3 text-ink ${index > 0 ? 'border-t border-border' : ''}`}
                >
                  {line.amount == null
                    ? line.label
                    : `${line.label} · ${formatCurrency(line.amount)}`}
                </label>
              </li>
            ))}
          </ul>
          {errors.lines && (
            <p role="alert" className="text-sm text-danger">
              {errors.lines}
            </p>
          )}
        </BookingCard>
        <Textarea
          label="What would you like changed?"
          placeholder="Say what looks high, or what you can do yourself"
          rows={3}
          value={note}
          onChange={(event) => {
            setNote(event.target.value);
            setErrors((current) => ({ ...current, note: '' }));
          }}
          error={errors.note}
          action={
            <VoiceTypingButton
              label="What would you like changed?"
              value={note}
              onText={(text) => {
                setNote(text);
                setErrors((current) => ({ ...current, note: '' }));
              }}
            />
          }
        />
      </Columns>
    </form>
  );
}

/** Ask the provider to change their quote. */
export default function QuoteChangesPage() {
  const { id } = useParams();
  const { data: quote, error } = useServiceData(getQuote, { id });

  if (error) {
    return (
      <LoadError title="We couldn’t open this quote" error={error}>
        <TextLink to={ROUTES.dashboard}>Back to home</TextLink>
      </LoadError>
    );
  }
  if (!quote || quote.id !== id) return <PageLoader />;
  const version = openVersion(quote);
  if (version.changesRequested) {
    return <Navigate to={generatePath(ROUTES.quoteChangesSent, { id })} replace />;
  }
  if (!version.open) return <Navigate to={quoteUrl(quote)} replace />;

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs
        items={[{ label: 'Quotes', to: quotesUrl(quote) }, { label: `#${shortId(id)}` }]}
      />
      <RecordHeader title="Request changes">
        Quote #{shortId(id)} · {formatCurrency(version.total)}. Tick the lines you want{' '}
        {quote.provider.shortName} to look at again.
      </RecordHeader>
      <ChangesForm quote={quote} work={version.work} />
    </div>
  );
}
