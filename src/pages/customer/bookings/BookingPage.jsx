import { useEffect, useState } from 'react';
import { CircleAlert, Clock } from 'lucide-react';
import { generatePath, useParams } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import {
  ActionRow,
  BookingCard,
  Columns,
  MessageButton,
  PaymentNote,
  ProviderCard,
  RecordHeader,
  SiteVisitCard,
} from '@/components/bookings/BookingParts';
import { Alert, Breadcrumbs, Button, LoadError, TextLink } from '@/components/ui';
import { BOOKING_STATUS } from '@/constants/bookingStatus';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getBooking } from '@/services/bookingService';
import { formatCurrency, formatDay, formatTime } from '@/utils/format';
import { searchUrl } from '@/utils/searchParams';
import NewTimeSuggested from './NewTimeSuggested';

const NEXT_STEPS = [
  'Initial quote accepted',
  'Site visit',
  'Revised quote if needed',
  'Paid into escrow',
  'Work starts',
];

const POLL_MS = 3000;

const quoteUrl = (booking) => generatePath(ROUTES.quote, { id: booking.quote.id });

function WhatHappensNext() {
  return (
    <BookingCard title="What happens next">
      <ol className="flex flex-col gap-2.5">
        {NEXT_STEPS.map((step, index) => (
          <li key={step} className="flex items-center gap-2.5">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-footer font-semibold text-primary">
              {index + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
    </BookingCard>
  );
}

/** The quote button beside the visit: the revised quote once it arrives. */
function quoteButtonLabel(booking) {
  if (booking.quote.revisionStatus) return 'Revised quote received';
  return 'View quote';
}

/** What to say above the visit, by where the quote is up to after it. */
function VisitNews({ booking }) {
  const { provider, quote } = booking;
  const { shortName } = provider;
  const news = {
    revised: {
      variant: 'success',
      title: `${shortName} sent a revised quote`,
      text: 'The visit showed more work. Review the revised quote to carry on.',
    },
    'top-up': {
      variant: 'success',
      title: 'You accepted the revised quote',
      text: 'Top up escrow to confirm the work day.',
    },
    work: {
      variant: 'success',
      title: 'Your work day is confirmed',
      text: quote.revisionStatus
        ? `The revised quote is paid into escrow and ${shortName} can start.`
        : `${shortName} visited and kept the quote, so the work can start.`,
    },
    closed: {
      variant: 'info',
      title: 'You rejected the revised quote',
      text: `${shortName}’s transport fare was paid from escrow and the rest is refunded. This project is closed.`,
    },
  }[quote.stage] ?? {
    variant: 'success',
    title: `${shortName} accepted your visit time`,
    text: `${shortName} inspects the job. If they find more work, they send a revised quote.`,
  };
  return (
    <Alert
      variant={news.variant}
      title={news.title}
      icon={news.variant === 'info' ? <CircleAlert /> : undefined}
    >
      {news.text}
    </Alert>
  );
}

/** The provider accepted the customer's time. */
function VisitAccepted({ booking }) {
  const { provider, quote } = booking;
  return (
    <Columns
      aside={
        <>
          <ProviderCard provider={provider} />
          <MessageButton provider={provider} />
          <Button to={quoteUrl(booking)} variant="soft" fullWidth>
            {quoteButtonLabel(booking)}
          </Button>
        </>
      }
    >
      <VisitNews booking={booking} />
      <SiteVisitCard booking={booking} />
      {quote.stage !== 'closed' && <PaymentNote booking={booking} />}
      {quote.stage !== 'closed' && <WhatHappensNext />}
    </Columns>
  );
}

/** The customer accepted the provider's new time. */
function VisitBooked({ booking }) {
  return (
    <Columns aside={<ProviderCard provider={booking.provider} />}>
      <SiteVisitCard booking={booking} />
      <PaymentNote booking={booking} />
      <ActionRow>
        <Button to={ROUTES.myProjects} variant="secondary" size="sm">
          Back to my projects
        </Button>
        <Button to={quoteUrl(booking)} size="sm">
          {quoteButtonLabel(booking)}
        </Button>
      </ActionRow>
    </Columns>
  );
}

/** The provider declined: the escrow is refunded in full. */
function Declined({ booking }) {
  const { id, category, requestedFrom } = booking.project;
  // A request sent to one provider has nobody else on it yet, so search instead.
  const othersUrl = requestedFrom ? searchUrl({ category }) : generatePath(ROUTES.project, { id });
  return (
    <div className="flex flex-col gap-4">
      <Alert variant="info" title="Full refund" icon={<CircleAlert />}>
        {booking.provider.shortName} didn’t visit, so your {formatCurrency(booking.quote.escrow)} is
        refunded in full. Other {booking.provider.noun} near {booking.project.area} can take the
        job.
      </Alert>
      <ActionRow>
        <Button to={ROUTES.myProjects} variant="secondary" size="sm">
          Back to my projects
        </Button>
        <Button to={othersUrl} size="sm">
          Find another provider
        </Button>
      </ActionRow>
    </div>
  );
}

/** Not designed: the provider hasn't answered yet. */
function WaitingForReply({ booking }) {
  const { provider } = booking;
  return (
    <Columns
      aside={
        <>
          <ProviderCard provider={provider} />
          <MessageButton provider={provider} />
        </>
      }
    >
      <Alert
        variant="info"
        title={`We sent your visit time to ${provider.shortName}`}
        icon={<Clock />}
      >
        {provider.shortName} will accept it or suggest a new one.
      </Alert>
      <SiteVisitCard booking={booking} />
      <PaymentNote booking={booking} />
      <WhatHappensNext />
    </Columns>
  );
}

/** Title, intro and content for the booking's current state. */
function bookingView(booking, onChange) {
  const { project, provider, quote, status, visitAt, acceptedBy } = booking;
  const view = {
    title: 'Booking · site visit',
    intro: `${project.title} · ${project.addressLabel}`,
  };
  if (status === 'declined') {
    return {
      title: `${provider.shortName} can’t take this job`,
      intro: `${provider.shortName} declined the booking because no nearby date works for them.`,
      content: <Declined booking={booking} />,
    };
  }
  if (status === 'booked' && acceptedBy === 'customer' && quote.stage === 'visit') {
    return {
      title: 'Visit booked',
      intro: `${provider.shortName} visits on ${formatDay(visitAt)} at ${formatTime(visitAt)} to inspect the job. If they find more work, they send a revised quote.`,
      content: <VisitBooked booking={booking} />,
    };
  }
  if (status === 'booked') return { ...view, content: <VisitAccepted booking={booking} /> };
  if (status === 'new-time') {
    return {
      ...view,
      content: (
        <Columns
          aside={
            <>
              <ProviderCard provider={provider} />
              <MessageButton provider={provider} />
            </>
          }
        >
          <NewTimeSuggested booking={booking} onChange={onChange} />
        </Columns>
      ),
    };
  }
  return { ...view, content: <WaitingForReply booking={booking} /> };
}

/** Site visit booking; the booking's status decides the screen. */
export default function BookingPage() {
  const { id } = useParams();
  const { data, error, loading, reload } = useServiceData(getBooking, { id });
  const [updated, setUpdated] = useState(null); // after accepting or suggesting a time
  const booking = loading && updated?.id === id ? updated : data;
  const waiting = booking?.status === 'booked' && booking.quote.stage === 'visit';

  useEffect(() => {
    if (!waiting) return undefined;
    const timer = setInterval(reload, POLL_MS);
    return () => clearInterval(timer);
  }, [waiting, reload]);

  if (error) {
    return (
      <LoadError title="We couldn’t open this booking" error={error}>
        <TextLink to={ROUTES.dashboard}>Back to home</TextLink>
      </LoadError>
    );
  }
  if (!booking || (loading && booking.id !== id)) return <PageLoader />;

  const handleChange = (next) => {
    setUpdated(next);
    reload();
    window.scrollTo(0, 0);
  };
  const { title, intro, content } = bookingView(booking, handleChange);

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs
        items={[{ label: 'My projects', to: ROUTES.myProjects }, { label: booking.project.title }]}
      />
      <RecordHeader title={title} status={BOOKING_STATUS[booking.status]}>
        {intro}
      </RecordHeader>
      {content}
    </div>
  );
}
