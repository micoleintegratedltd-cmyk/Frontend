import { useEffect } from 'react';
import { Check } from 'lucide-react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { ActionRow, BookingCard, RecordHeader } from '@/components/bookings/BookingParts';
import PageLoader from '@/components/layout/PageLoader';
import { Button, LoadError, TextLink } from '@/components/ui';
import { QUOTE_STATUS } from '@/constants/quoteStatus';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getQuote } from '@/services/quoteService';
import { cn } from '@/utils/cn';
import { formatMoment } from '@/utils/format';
import { quotesUrl, quoteUrl } from '@/utils/quoteLinks';
import { openVersion } from './openVersion';

// Until the API has live updates, check for the revised quote this often.
const REFRESH_MS = 3000;

const MARKERS = {
  done: 'bg-success text-white',
  current: 'border-2 border-primary bg-primary-soft',
  todo: 'bg-border/60',
};

/** `steps` = [{ title, detail, state: "done" | "current" | "todo" }]. */
function NextSteps({ steps }) {
  return (
    <BookingCard title="Next">
      <ol className="flex flex-col">
        {steps.map((step, index) => (
          <li key={step.title} className="flex items-center gap-3">
            <span
              className={cn(
                'flex size-6.5 shrink-0 items-center justify-center rounded-full',
                MARKERS[step.state],
              )}
            >
              {step.state === 'done' && <Check className="size-4" aria-label="Done" />}
            </span>
            <span
              className={cn('flex flex-1 flex-col py-3', index > 0 && 'border-t border-border')}
            >
              <span className="font-semibold text-ink">{step.title}</span>
              {step.detail && (
                <span
                  className={cn(
                    'text-sm',
                    step.state === 'current' ? 'text-primary' : 'text-muted',
                  )}
                >
                  {step.detail}
                </span>
              )}
            </span>
          </li>
        ))}
      </ol>
    </BookingCard>
  );
}

/** Changes sent: wait for the provider's revised quote, then open it. */
export default function QuoteChangesSentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: quote, error, reload } = useServiceData(getQuote, { id });
  const version = quote ? openVersion(quote) : null;
  const waiting = Boolean(version?.changesRequested);

  useEffect(() => {
    if (!waiting) return undefined;
    const timer = setInterval(reload, REFRESH_MS);
    return () => clearInterval(timer);
  }, [waiting, reload]);

  if (error && !quote) {
    return (
      <LoadError title="We couldn’t open this request" error={error}>
        <TextLink to={ROUTES.dashboard}>Back to home</TextLink>
      </LoadError>
    );
  }
  if (!quote || quote.id !== id) return <PageLoader />;
  if (!waiting && !version.answered) {
    return <Navigate to={quoteUrl(quote)} replace />;
  }

  const { shortName } = quote.provider;
  return (
    <div className="flex flex-col gap-5">
      <RecordHeader
        title="Request sent"
        status={
          waiting ? { label: `Waiting for ${shortName}`, tone: 'warning' } : QUOTE_STATUS.revised
        }
      >
        {waiting
          ? `${shortName} will review your changes and send a revised quote. We’ll notify you.`
          : `${shortName} reviewed your changes and sent a revised quote.`}
      </RecordHeader>
      <NextSteps
        steps={[
          { title: 'Changes sent', detail: formatMoment(version.changesSentAt), state: 'done' },
          {
            title: `${shortName} revises the quote`,
            detail: waiting ? 'Usually within a few hours' : null,
            state: waiting ? 'current' : 'done',
          },
          { title: 'You review the revised quote', state: waiting ? 'todo' : 'current' },
        ]}
      />
      <ActionRow>
        <Button to={quotesUrl(quote)} variant="secondary" size="sm">
          Back to quotes
        </Button>
        <Button size="sm" disabled={waiting} onClick={() => navigate(quoteUrl(quote))}>
          Revised quote received
        </Button>
      </ActionRow>
    </div>
  );
}
