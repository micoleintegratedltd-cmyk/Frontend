import { generatePath } from 'react-router';
import { AppImage, Button, Card, LoadError, Spinner, StatusPill } from '@/components/ui';
import { BOOKING_STATUS } from '@/constants/bookingStatus';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getProjectBookings } from '@/services/bookingService';
import { formatDayTime } from '@/utils/format';

function BookingRow({ booking }) {
  const { provider, status } = booking;
  const { label, tone } = BOOKING_STATUS[status];
  const visitAt = booking.suggestedAt ?? booking.visitAt;

  return (
    <li className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <AppImage src={provider.image} alt="" className="size-11 shrink-0 rounded-full" />
        <div className="flex min-w-0 flex-col">
          <span className="truncate font-semibold text-ink">{provider.name}</span>
          <span className="text-sm text-muted">
            {status === 'declined' ? 'No visit booked' : `Site visit · ${formatDayTime(visitAt)}`}
          </span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-4">
        <StatusPill size="sm" tone={tone}>
          {label}
        </StatusPill>
        <Button
          to={generatePath(ROUTES.booking, { id: booking.id })}
          variant="secondary"
          size="sm"
          className="shrink-0"
        >
          View booking
        </Button>
      </div>
    </li>
  );
}

/** Booking tab: the site visits for this project. */
export default function BookingTab({ projectId, onSeeProviders }) {
  const { data: bookings, error } = useServiceData(getProjectBookings, { projectId });

  if (error) {
    return <LoadError title="We couldn’t load your bookings" error={error} />;
  }
  if (!bookings) {
    return (
      <div className="flex justify-center py-10 text-primary">
        <Spinner size="lg" label="Loading bookings" />
      </div>
    );
  }
  if (bookings.length === 0) {
    return (
      <Card rounded="xl" className="flex flex-col items-start gap-4 p-6">
        <div>
          <h2 className="text-lead font-bold text-ink">No site visits yet</h2>
          <p className="mt-1">
            You book the site visit after you accept and pay a provider’s quote.
          </p>
        </div>
        <Button variant="secondary" onClick={onSeeProviders}>
          See interested providers
        </Button>
      </Card>
    );
  }
  return (
    <Card as="ul" rounded="xl" className="divide-y divide-border" aria-label="Site visits">
      {bookings.map((booking) => (
        <BookingRow key={booking.id} booking={booking} />
      ))}
    </Card>
  );
}
