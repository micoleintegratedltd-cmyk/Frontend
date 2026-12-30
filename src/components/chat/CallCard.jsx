import { useState } from 'react';
import { MessageCircle, Mic, MicOff, X } from 'lucide-react';
import { Link } from 'react-router';
import { cn } from '@/utils/cn';
import { useCallTimer } from '@/hooks/useCallTimer';
import { formatTimer } from '@/utils/format';
import ChatAvatar from './ChatAvatar';

const controlClass =
  'flex size-15 cursor-pointer items-center justify-center rounded-full text-white transition-colors *:size-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

/** TODO: UI only. Nothing is called or recorded until a calling provider is connected. */
export default function CallCard({ name, image, initials, subtitle, chatUrl, note }) {
  const seconds = useCallTimer();
  const [muted, setMuted] = useState(false);

  return (
    <div className="mx-auto mt-2 flex w-full max-w-115 flex-col items-center gap-5 rounded-xl bg-linear-to-r from-navy via-cobalt to-primary px-6 py-12 text-center text-white sm:mt-6">
      <span className="flex items-center gap-1.5 rounded-full bg-danger px-3 py-1 text-label">
        <span className="size-2 rounded-full bg-white" aria-hidden="true" />
        Recording
      </span>
      <ChatAvatar image={image} initials={initials} className="size-28 text-3xl" />
      <h1 className="text-3xl text-white">{name}</h1>
      <p className="text-control text-white/80">
        {formatTimer(seconds, { padMinutes: true })} · {subtitle}
      </p>
      <div className="flex gap-5 py-3">
        <button
          type="button"
          aria-pressed={muted}
          aria-label={muted ? 'Turn microphone on' : 'Mute microphone'}
          onClick={() => setMuted(!muted)}
          className={cn(controlClass, muted ? 'bg-white/40' : 'bg-white/15 hover:bg-white/25')}
        >
          {muted ? <MicOff /> : <Mic />}
        </button>
        <Link
          to={chatUrl}
          aria-label="Open chat"
          className={cn(controlClass, 'bg-white/15 hover:bg-white/25')}
        >
          <MessageCircle />
        </Link>
        <Link
          to={chatUrl}
          replace
          aria-label="End call"
          className={cn(controlClass, 'bg-danger hover:bg-danger/90')}
        >
          <X />
        </Link>
      </div>
      <p className="text-sm text-white/70">{note}</p>
    </div>
  );
}
