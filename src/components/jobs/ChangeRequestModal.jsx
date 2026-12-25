import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import VoiceNoteInput from '@/components/voice/VoiceNoteInput';
import { Alert, Button, DetailList, IconBadge, Modal, Textarea } from '@/components/ui';
import { errorMessage } from '@/utils/errors';

/** `blocked` = { title, text } disables sending; `extra` renders inputs kept in `fields`. */
export default function ChangeRequestModal({
  title,
  intro,
  label = 'What’s changing',
  placeholder,
  initialRequest = '',
  initialFields = {},
  extra,
  details,
  blocked,
  sendLabel,
  errorTitle = 'We couldn’t send your request',
  onSend,
  onClose,
}) {
  const [request, setRequest] = useState(initialRequest);
  const [fields, setFields] = useState(initialFields);
  const [voice, setVoice] = useState(null);
  const [state, setState] = useState({ sending: false, error: '', fieldError: '' });

  const handleSend = async (event) => {
    event.preventDefault();
    if (!request.trim()) {
      setState({ sending: false, error: '', fieldError: 'Describe what you’d like changed' });
      return;
    }
    setState({ sending: true, error: '', fieldError: '' });
    try {
      await onSend({ request: request.trim(), voice, ...fields });
    } catch (error) {
      setState({ sending: false, error: errorMessage(error), fieldError: '' });
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      centered
      icon={<IconBadge icon={<MessageCircle />} tone="warning" round />}
      title={title}
    >
      <form noValidate onSubmit={handleSend} className="flex flex-col gap-5">
        <p className="text-center">{intro}</p>
        <Textarea
          label={label}
          placeholder={placeholder}
          rows={3}
          value={request}
          onChange={(event) => {
            setRequest(event.target.value);
            setState((current) => ({ ...current, fieldError: '' }));
          }}
          error={state.fieldError}
        />
        {extra?.(fields, (changes) => setFields((current) => ({ ...current, ...changes })))}
        <VoiceNoteInput
          value={voice}
          onChange={setVoice}
          variant="outline"
          title="Add a voice note (optional)"
          hint="English, Pidgin, Yoruba, Igbo or Hausa."
        />
        <DetailList className="rounded-lg bg-surface p-5" items={details({ voice, ...fields })} />
        {blocked && (
          <Alert variant="warning" title={blocked.title}>
            {blocked.text}
          </Alert>
        )}
        {state.error && (
          <Alert variant="danger" title={errorTitle}>
            {state.error}
          </Alert>
        )}
        <div className="flex flex-col gap-3">
          <Button type="submit" fullWidth loading={state.sending} disabled={Boolean(blocked)}>
            {sendLabel}
          </Button>
          <Button variant="secondary" fullWidth disabled={state.sending} onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
}
