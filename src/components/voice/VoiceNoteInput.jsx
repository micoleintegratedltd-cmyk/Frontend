import { X } from 'lucide-react';
import VoiceNoteField from './VoiceNoteField';
import VoiceNotePlayer from './VoiceNotePlayer';

/** Record a voice note, then play or remove it. `value` is { blob, url, seconds } or null. */
export default function VoiceNoteInput({ value, onChange, label = 'Your voice note', ...field }) {
  if (!value) return <VoiceNoteField onRecorded={onChange} {...field} />;
  return (
    <VoiceNotePlayer
      url={value.url}
      seconds={value.seconds}
      label={label}
      action={
        <button
          type="button"
          onClick={() => onChange(null)}
          aria-label="Remove voice note"
          className="cursor-pointer text-muted hover:text-ink"
        >
          <X className="size-5" />
        </button>
      }
    />
  );
}
