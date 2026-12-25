import { useState } from 'react';
import { CalendarDays, Check, CircleAlert, Clock, MapPin, Send } from 'lucide-react';
import { generatePath, Navigate, useNavigate, useParams } from 'react-router';
import { BookingCard, Columns, RecordHeader } from '@/components/bookings/BookingParts';
import PageLoader from '@/components/layout/PageLoader';
import VoiceTypingButton from '@/components/voice/VoiceTypingButton';
import {
  Alert,
  Breadcrumbs,
  Button,
  DetailList,
  Input,
  LoadError,
  Select,
  Textarea,
  TextLink,
} from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getVisitBooking, requestVisit } from '@/services/bookingService';
import { cn } from '@/utils/cn';
import { formatCurrency, formatTime, shortId } from '@/utils/format';
import { visitDate } from '@/utils/visitTime';
import { errorMessage } from '@/utils/errors';

const STEPS = [
  { label: 'Initial quote accepted', state: 'done' },
  { label: 'Paid into escrow', state: 'done' },
  { label: 'Book the site visit', state: 'current' },
  { label: 'Revised quote if needed', state: 'todo' },
  { label: 'Work starts', state: 'todo' },
];

function WhatHappensNext() {
  return (
    <BookingCard title="What happens next" bold>
      <ul className="flex flex-col gap-3">
        {STEPS.map((step) => (
          <li
            key={step.label}
            className={cn(
              'flex items-center gap-2.5',
              step.state === 'todo' ? 'text-muted' : 'text-ink',
            )}
          >
            {step.state === 'done' ? (
              <Check className="size-5 shrink-0" aria-hidden="true" />
            ) : (
              <span
                aria-hidden="true"
                className={cn(
                  'mx-0.5 size-4 shrink-0 rounded-full border',
                  step.state === 'current' ? 'border-ink bg-ink' : 'border-muted',
                )}
              />
            )}
            {step.label}
            <span className="sr-only">{step.state === 'done' ? '(done)' : ''}</span>
          </li>
        ))}
      </ul>
    </BookingCard>
  );
}

function VisitForm({ options }) {
  const navigate = useNavigate();
  const { quote, address, days, times } = options;
  const { shortName } = quote.provider;
  const [day, setDay] = useState(days[0]);
  const [time, setTime] = useState(times.includes('10:00') ? '10:00' : times[0]);
  const [note, setNote] = useState('');
  const [state, setState] = useState({ sending: false, error: '' });

  const handleSend = async (event) => {
    event.preventDefault();
    setState({ sending: true, error: '' });
    try {
      const booking = await requestVisit({
        quoteId: quote.id,
        visitAt: `${day}T${time}`,
        note: note.trim(),
      });
      navigate(generatePath(ROUTES.booking, { id: booking.id }), { replace: true });
    } catch (error) {
      setState({ sending: false, error: errorMessage(error) });
    }
  };

  return (
    <Columns
      aside={
        <>
          <BookingCard title="Job" bold>
            <DetailList
              items={[
                { label: 'Provider', value: quote.provider.name },
                { label: 'Service', value: quote.service },
                {
                  label: 'Quote',
                  value: `#${shortId(quote.id)} · ${formatCurrency(quote.total)}`,
                },
                { label: 'In escrow', value: formatCurrency(quote.total) },
              ]}
            />
          </BookingCard>
          <WhatHappensNext />
        </>
      }
    >
      <BookingCard title="Suggest a visit time" bold>
        <form noValidate onSubmit={handleSend} className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Date"
              leftIcon={<CalendarDays />}
              value={day}
              onChange={(event) => setDay(event.target.value)}
              options={days.map((value) => ({ value, label: visitDate(`${value}T12:00`) }))}
            />
            <Select
              label="Time"
              leftIcon={<Clock />}
              value={time}
              onChange={(event) => setTime(event.target.value)}
              options={times.map((value) => ({ value, label: formatTime(`${day}T${value}`) }))}
            />
          </div>
          <Input label="Address" leftIcon={<MapPin />} value={address} readOnly />
          <Textarea
            label={`Note for ${shortName} (optional)`}
            placeholder="Gate code, parking, who to call on arrival"
            rows={3}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            action={
              <VoiceTypingButton
                label={`Note for ${shortName}`}
                onText={(text) => setNote((current) => `${current} ${text}`.trim())}
              />
            }
          />
          <Alert variant="info" icon={<CircleAlert />}>
            {shortName} can accept your time or suggest another. If the visit shows more work,{' '}
            {shortName} sends a revised quote that you can accept or reject.
          </Alert>
          {state.error && (
            <Alert variant="danger" title="We couldn’t send your visit time">
              {state.error}
            </Alert>
          )}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              to={generatePath(ROUTES.quote, { id: quote.id })}
              variant="secondary"
              disabled={state.sending}
            >
              Cancel
            </Button>
            <Button type="submit" leftIcon={<Send />} loading={state.sending}>
              Send to {shortName}
            </Button>
          </div>
        </form>
      </BookingCard>
    </Columns>
  );
}

/** Book the site visit, after the initial quote is accepted and paid into escrow. */
export default function BookVisitPage() {
  const { id } = useParams();
  const { data: options, error } = useServiceData(getVisitBooking, { quoteId: id });

  if (error) {
    return (
      <LoadError title="We couldn’t open this booking" error={error}>
        <TextLink to={ROUTES.dashboard}>Back to home</TextLink>
      </LoadError>
    );
  }
  if (!options || options.quote.id !== id) return <PageLoader />;
  const { quote } = options;
  if (quote.stage !== 'book-visit') {
    return <Navigate to={generatePath(ROUTES.quote, { id })} replace />;
  }

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs
        items={[
          { label: 'My projects', to: ROUTES.myProjects },
          {
            label: quote.service,
            to: `${generatePath(ROUTES.project, { id: quote.project.id })}?tab=booking`,
          },
          { label: 'Book the site visit' },
        ]}
      />
      <RecordHeader
        title={`Book ${quote.provider.shortName}’s site visit`}
        status={{ label: 'Paid into escrow', tone: 'success' }}
      >
        You accepted the initial quote and paid into escrow. Suggest a time for{' '}
        {quote.provider.shortName} to visit and inspect the job.
      </RecordHeader>
      <VisitForm options={options} />
    </div>
  );
}
