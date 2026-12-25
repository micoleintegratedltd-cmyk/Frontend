import { Calendar } from 'lucide-react';
import VisitTimeForm from '@/components/bookings/VisitTimeForm';
import { IconBadge, LoadError, Modal, Spinner } from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { getVisitOptions, suggestTime } from '@/services/bookingService';

function SuggestTime({ booking, onSent, onClose }) {
  const { data: options, error } = useServiceData(getVisitOptions, {
    providerId: booking.provider.id,
  });

  if (error) {
    return <LoadError title="We couldn’t load visit times" error={error} />;
  }
  if (!options) {
    return (
      <div className="flex justify-center py-10 text-primary">
        <Spinner size="lg" label="Loading visit times" />
      </div>
    );
  }
  return (
    <VisitTimeForm
      options={options}
      submitLabel={`Send to ${booking.provider.shortName}`}
      onSubmit={async (visitAt) => onSent(await suggestTime({ id: booking.id, visitAt }))}
      onCancel={onClose}
    />
  );
}

/** `onSent(booking)` gets the updated booking. */
export default function SuggestTimeModal({ open, booking, onSent, onClose }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      icon={<IconBadge icon={<Calendar />} />}
      title="Suggest another time"
      description={`${booking.provider.shortName} will accept it or suggest a new one.`}
    >
      {open && <SuggestTime booking={booking} onSent={onSent} onClose={onClose} />}
    </Modal>
  );
}
