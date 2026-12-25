import { useState } from 'react';
import { X } from 'lucide-react';
import { Alert, Button, ChoiceCard, IconBadge, Modal, Textarea } from '@/components/ui';
import VoiceTypingButton from '@/components/voice/VoiceTypingButton';
import { rejectQuote, rejectRevision } from '@/services/quoteService';
import { formatCurrency } from '@/utils/format';
import { errorMessage } from '@/utils/errors';

const REASONS = [
  { value: 'price', label: 'The price is too high' },
  { value: 'other-provider', label: 'I found another provider' },
  { value: 'not-needed', label: 'I no longer need the job' },
  { value: 'other', label: 'Other reason' },
];

function RejectForm({ quote, revised, onRejected, onClose }) {
  const [reason, setReason] = useState(REASONS[0].value);
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState('');
  const [state, setState] = useState({ sending: false, error: '' });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (reason === 'other' && !note.trim()) {
      setNoteError('Write your reason');
      return;
    }
    setState({ sending: true, error: '' });
    try {
      const reject = revised ? rejectRevision : rejectQuote;
      onRejected(await reject({ id: quote.id, reason, note: note.trim() }));
    } catch (error) {
      setState({ sending: false, error: errorMessage(error) });
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-label text-ink">Reason</legend>
        {REASONS.map((item) => (
          <ChoiceCard
            key={item.value}
            name="reject-reason"
            value={item.value}
            title={item.label}
            dotSide="right"
            checked={reason === item.value}
            onChange={() => {
              setReason(item.value);
              setNoteError('');
            }}
          />
        ))}
      </fieldset>
      <Textarea
        aria-label="Write your reason"
        placeholder="Write your reason"
        rows={3}
        value={note}
        onChange={(event) => {
          setNote(event.target.value);
          setNoteError('');
        }}
        error={noteError}
        action={
          <VoiceTypingButton
            label="Your reason"
            value={note}
            onText={(text) => {
              setNote(text);
              setNoteError('');
            }}
          />
        }
      />
      {state.error && (
        <Alert variant="danger" title="We couldn’t reject this quote">
          {state.error}
        </Alert>
      )}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <Button variant="secondary" onClick={onClose} disabled={state.sending}>
          Keep the quote
        </Button>
        <Button type="submit" variant="danger" loading={state.sending}>
          Reject quote
        </Button>
      </div>
    </form>
  );
}

/** `revised`: after the visit the transport fare comes from escrow; the rest is refunded. */
export default function RejectQuoteModal({ open, quote, revised = false, onRejected, onClose }) {
  const { shortName } = quote.provider;
  const fee = formatCurrency(quote.transportFee);
  const refund = formatCurrency(quote.total - quote.transportFee);
  return (
    <Modal
      open={open}
      onClose={onClose}
      icon={<IconBadge icon={<X />} tone="danger" />}
      title="Reject this quote?"
      description={
        revised
          ? `${shortName} will be told and your project will close. ${shortName}’s ${fee} transport fare is paid from escrow and ${refund} is refunded to you.`
          : `${shortName} will be told and your request will close. ${shortName} hasn’t visited yet, so there is nothing to pay.`
      }
    >
      {open && (
        <RejectForm quote={quote} revised={revised} onRejected={onRejected} onClose={onClose} />
      )}
    </Modal>
  );
}
