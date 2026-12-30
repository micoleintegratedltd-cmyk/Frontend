import { useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { ProgressBar } from '@/components/ui';
import { cn } from '@/utils/cn';
import { formatDuration } from '@/utils/format';

export default function VoiceNotePlayer({ url, seconds, label, action, className }) {
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);

  const toggle = () => {
    if (playing) audio.current.pause();
    else audio.current.play().catch(() => setPlaying(false));
  };

  return (
    <div className={cn('flex items-center gap-4 rounded-lg bg-surface p-3', className)}>
      <audio
        ref={audio}
        src={url}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPosition(0)}
        onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? 'Pause voice note' : 'Play voice note'}
        className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-white hover:bg-primary/90"
      >
        {playing ? <Pause className="size-4.5" /> : <Play className="size-4.5" />}
      </button>
      <ProgressBar value={(position / seconds) * 100} label="Voice note played" />
      <span className="shrink-0 text-sm text-muted">
        {label && `${label} · `}
        {formatDuration(seconds)}
      </span>
      {action}
    </div>
  );
}
