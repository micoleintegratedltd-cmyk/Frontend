import { Check, Mic } from 'lucide-react';
import Waveform from '@/components/voice/Waveform';
import { Button } from '@/components/ui';
import { MIC_ERRORS } from '@/constants/micErrors';
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder';
import { formatDuration } from '@/utils/format';

import { cn } from '@/utils/cn';

const BOXES = {
  soft: 'rounded-lg bg-primary-soft p-3.5 hover:bg-primary/10',
  outline: 'rounded-lg border border-border bg-white p-4 hover:border-primary/40',
  surface: 'rounded-lg bg-surface p-4 hover:bg-primary-soft',
};

function MicIcon({ variant }) {
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center',
        variant === 'soft' && 'size-9 rounded-full bg-primary text-white',
        variant === 'outline' && 'size-10 rounded-sm bg-primary-soft text-primary',
        variant === 'surface' && 'size-8 text-primary',
      )}
    >
      <Mic className="size-4.5" aria-hidden="true" />
    </span>
  );
}

/** Records in place; `onRecorded({ blob, url, seconds })`. */
export default function VoiceNoteField({
  onRecorded,
  title = 'Describe it with your voice',
  hint = 'Your recording is sent with the request',
  variant = 'soft',
}) {
  const boxClass = cn('flex min-h-16 w-full items-center gap-3', BOXES[variant]);
  const recorder = useVoiceRecorder({ maxSeconds: 120 });
  const active = recorder.status === 'recording' || recorder.status === 'limit';

  const handleDone = async () => {
    const recording = await recorder.stop();
    if (recording) onRecorded(recording);
  };

  if (active) {
    return (
      <div className={boxClass}>
        <MicIcon variant={variant} />
        <span role="status" className="flex-1 font-bold text-primary">
          Listening… {formatDuration(recorder.seconds)}
        </span>
        <span className="hidden sm:block">
          <Waveform levels={recorder.levels} />
        </span>
        <Button
          size="sm"
          leftIcon={<Check />}
          onClick={handleDone}
          disabled={recorder.seconds < 1}
          className="shrink-0"
        >
          Done
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={recorder.start}
        disabled={recorder.status === 'requesting'}
        className={cn(boxClass, 'cursor-pointer text-left transition-colors')}
      >
        <MicIcon variant={variant} />
        <span className="flex flex-col">
          <span className={cn('font-bold', variant === 'soft' ? 'text-primary' : 'text-ink')}>
            {title}
          </span>
          <span className="text-sm">{hint}</span>
        </span>
      </button>
      {MIC_ERRORS[recorder.status] && (
        <p role="alert" className="text-sm text-danger">
          {MIC_ERRORS[recorder.status]}
        </p>
      )}
    </div>
  );
}
