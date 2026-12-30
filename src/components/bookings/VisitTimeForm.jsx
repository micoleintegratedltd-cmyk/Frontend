import { useState } from 'react';
import { Alert, Button } from '@/components/ui';
import SlotPicker from './SlotPicker';
import { errorMessage } from '@/utils/errors';

const withValue = (list, value) => (list.includes(value) ? list : [...list, value].sort());

/** `preferredAt` ("YYYY-MM-DDTHH:MM") is preselected, and added if it isn’t a usual slot. */
export default function VisitTimeForm({ options, preferredAt, submitLabel, onSubmit, onCancel }) {
  const [preferredDay, preferredTime] = preferredAt?.split('T') ?? [];
  const days = preferredDay ? withValue(options.days, preferredDay) : options.days;
  const times = preferredTime ? withValue(options.times, preferredTime) : options.times;

  const [day, setDay] = useState(preferredDay ?? days[0]);
  const [time, setTime] = useState(preferredTime ?? times[0]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSending(true);
    setError('');
    try {
      await onSubmit(`${day}T${time}`);
    } catch (requestError) {
      setError(errorMessage(requestError));
      setSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <SlotPicker days={days} times={times} day={day} time={time} onDay={setDay} onTime={setTime} />
      {error && (
        <Alert variant="danger" title="We couldn’t send that time">
          {error}
        </Alert>
      )}
      <div className="grid grid-cols-2 gap-2.5">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={sending}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
