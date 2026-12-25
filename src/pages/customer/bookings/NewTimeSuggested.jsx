import { useState } from 'react';
import { ActionRow, BookingCard } from '@/components/bookings/BookingParts';
import { Alert, Button, DetailList, Divider } from '@/components/ui';
import { acceptSuggestedTime } from '@/services/bookingService';
import { formatDayTime } from '@/utils/format';
import SuggestTimeModal from './SuggestTimeModal';
import { errorMessage } from '@/utils/errors';

/** The provider suggested a new time: accept it, or suggest another. */
export default function NewTimeSuggested({ booking, onChange }) {
  const { shortName } = booking.provider;
  const [suggesting, setSuggesting] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState('');

  const handleAccept = async () => {
    setAccepting(true);
    setError('');
    try {
      onChange(await acceptSuggestedTime(booking.id));
    } catch (requestError) {
      setError(errorMessage(requestError));
      setAccepting(false);
    }
  };

  return (
    <>
      <Alert variant="warning" title={`${shortName} suggested a new time`}>
        Your time does not work for {shortName}. Accept their time or suggest another.
      </Alert>
      <BookingCard title="Visit time">
        <DetailList
          items={[
            { label: 'You suggested', value: formatDayTime(booking.visitAt) },
            {
              label: `${shortName} suggests`,
              value: <span className="text-primary">{formatDayTime(booking.suggestedAt)}</span>,
              strong: true,
            },
          ]}
        />
        {booking.note && (
          <>
            <Divider />
            <DetailList items={[{ label: `${shortName}’s note`, value: booking.note }]} />
          </>
        )}
      </BookingCard>
      {error && (
        <Alert variant="danger" title="We couldn’t accept that time">
          {error}
        </Alert>
      )}
      <ActionRow>
        <Button variant="secondary" size="sm" onClick={() => setSuggesting(true)}>
          Suggest another time
        </Button>
        <Button size="sm" loading={accepting} onClick={handleAccept}>
          Accept
        </Button>
      </ActionRow>
      <SuggestTimeModal
        open={suggesting}
        booking={booking}
        onSent={onChange}
        onClose={() => setSuggesting(false)}
      />
    </>
  );
}
