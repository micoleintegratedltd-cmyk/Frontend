import { cn } from '@/utils/cn';

const OWN_TONES = {
  primary: 'bg-primary text-white',
  whatsapp: 'bg-whatsapp-bubble text-ink',
};

const AVATAR_TONES = {
  navy: 'bg-linear-135 from-navy to-primary',
  primary: 'bg-primary',
};

function Bubble({ message, ownTone }) {
  const own = message.from === 'me';
  return (
    <li
      className={cn(
        'flex max-w-75 flex-col gap-1 rounded-md px-3.5 py-2.5 text-sm whitespace-pre-line',
        own ? cn('self-end', OWN_TONES[ownTone]) : 'self-start bg-white text-ink',
      )}
    >
      <span>{message.text}</span>
      {message.time && (
        <span
          className={cn(
            'text-footer',
            own && ownTone === 'primary' ? 'text-white/80' : 'text-muted',
          )}
        >
          {message.time}
        </span>
      )}
    </li>
  );
}

export default function WhatsAppChat({
  title,
  status,
  messages,
  ownTone = 'primary',
  avatarTone = 'navy',
  className,
}) {
  return (
    <div
      role="img"
      aria-label={`Example WhatsApp chat with ${title}`}
      className={cn('flex flex-col overflow-hidden rounded-xl shadow-xl', className)}
    >
      <div className="flex items-center gap-3 bg-whatsapp-dark px-4.5 py-3.5">
        <span
          aria-hidden="true"
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-full text-lead font-extrabold text-white',
            AVATAR_TONES[avatarTone],
          )}
        >
          M
        </span>
        <div className="flex flex-col">
          <span className="font-bold text-white">{title}</span>
          <span className="text-sm text-white/80">{status}</span>
        </div>
      </div>
      <ul className="flex flex-1 flex-col gap-3 bg-whatsapp-chat p-4">
        {messages.map((message, index) => (
          <Bubble key={index} message={message} ownTone={ownTone} />
        ))}
      </ul>
    </div>
  );
}
