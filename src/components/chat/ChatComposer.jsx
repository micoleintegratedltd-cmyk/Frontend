import { useRef, useState } from 'react';
import { Image as ImageIcon, Mic, Send, X } from 'lucide-react';
import VoiceTypingButton from '@/components/voice/VoiceTypingButton';
import { Button, Input } from '@/components/ui';
import { MIC_ERRORS } from '@/constants/micErrors';
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder';
import { formatDuration } from '@/utils/format';
import { useUploadRules } from '@/hooks/useUploadRules';
import { sizeLabel, typeNames, uploadError } from '@/utils/uploadRules';
import { errorMessage } from '@/utils/errors';

const iconButtonClass =
  'flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-sm transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50';

/** `onSend` returns a promise; the text stays in the box when it fails. */
export default function ChatComposer({ onSend, onTyping }) {
  const rules = useUploadRules('messageAttachment');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const fileInput = useRef(null);
  const recorder = useVoiceRecorder({ maxSeconds: 120 });
  const recording = recorder.status === 'recording' || recorder.status === 'limit';

  const send = async (message) => {
    setSending(true);
    setError('');
    try {
      await onSend(message);
      return true;
    } catch (sendError) {
      setError(errorMessage(sendError));
      return false;
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (recording) {
      const voice = await recorder.stop();
      if (voice) send({ voice });
      return;
    }
    if (text.trim() && (await send({ text: text.trim() }))) setText('');
  };

  const handleImage = (event) => {
    const [image] = event.target.files;
    event.target.value = '';
    if (!image) return;
    if (uploadError(image, rules)) {
      setError(`Send a ${typeNames(rules.contentTypes)} photo up to ${sizeLabel(rules.maxBytes)}.`);
      return;
    }
    send({ image });
  };

  const message = error || MIC_ERRORS[recorder.status];

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 border-t border-border p-4 sm:p-5">
      {message && (
        <p role="alert" className="text-sm text-danger">
          {message}
        </p>
      )}
      <div className="flex items-center gap-1.5">
        {recording ? (
          <>
            <button
              type="button"
              onClick={recorder.discard}
              aria-label="Delete recording"
              className={`${iconButtonClass} text-muted`}
            >
              <X className="size-5" />
            </button>
            <span
              role="status"
              className="flex h-13 flex-1 items-center font-semibold text-primary"
            >
              Recording… {formatDuration(recorder.seconds)}
            </span>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => fileInput.current.click()}
              disabled={sending}
              aria-label="Send a photo"
              className={`${iconButtonClass} text-muted`}
            >
              <ImageIcon className="size-5" />
            </button>
            <input
              ref={fileInput}
              type="file"
              accept={rules.contentTypes.join(',')}
              onChange={handleImage}
              className="hidden"
            />
            <button
              type="button"
              onClick={recorder.start}
              disabled={sending || recorder.status === 'requesting'}
              aria-label="Record a voice note"
              className={`${iconButtonClass} text-primary`}
            >
              <Mic className="size-5" />
            </button>
            <Input
              aria-label="Message"
              placeholder="Write a message…"
              autoComplete="off"
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                if (event.target.value.trim()) onTyping?.();
              }}
              rightIcon={<VoiceTypingButton label="Message" value={text} onText={setText} />}
              className="min-w-0 flex-1"
            />
          </>
        )}
        <Button
          type="submit"
          leftIcon={<Send />}
          loading={sending}
          disabled={recording ? recorder.seconds < 1 : !text.trim()}
          className="ml-1.5 shrink-0"
        >
          <span className="sr-only sm:not-sr-only">Send</span>
        </Button>
      </div>
    </form>
  );
}
