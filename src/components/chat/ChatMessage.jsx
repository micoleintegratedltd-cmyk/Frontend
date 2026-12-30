import { Check, CheckCheck, ShieldCheck } from 'lucide-react';
import VoiceNotePlayer from '@/components/voice/VoiceNotePlayer';
import { AppImage } from '@/components/ui';
import { cn } from '@/utils/cn';
import { formatClock, formatWeekday, isTodayDate } from '@/utils/format';

const SENDERS = { customer: 'You:', provider: 'Provider:', support: 'AskMico Support:' };

const HIDDEN_NOTE =
  'It looked like it shared a phone number, social media handle or WhatsApp. Keep chats and payments on AskMico so escrow protects you.';

/** A message AskMico hid because it shared contact details. */
function HiddenMessage({ note = HIDDEN_NOTE }) {
  return (
    <li className="flex w-full gap-3 rounded-lg bg-warning-soft p-4 sm:px-5">
      <ShieldCheck className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden="true" />
      <div className="flex flex-col gap-1">
        <p className="font-semibold text-ink">Message hidden by AskMico</p>
        <p className="text-sm text-body">{note}</p>
      </div>
    </li>
  );
}

/** Sent (one tick) or read by the other side (two ticks). */
function ReadMark({ read }) {
  const Icon = read ? CheckCheck : Check;
  return (
    <>
      <Icon className="size-3.5" aria-hidden="true" />
      <span className="sr-only">{read ? 'Read' : 'Sent'}</span>
    </>
  );
}

/** `withDay` adds the weekday to an earlier day’s time ("Fri 16:42"); `read` shows ticks. */
export default function ChatMessage({ message, hiddenNote, withDay = false }) {
  // `mine` is set where the signed-in user isn't the customer.
  const mine = message.mine ?? message.from === 'customer';
  if (message.hidden) return <HiddenMessage note={hiddenNote} />;

  return (
    <li
      className={cn(
        'flex max-w-full flex-col gap-1 rounded-lg px-4 py-3 sm:max-w-118',
        mine ? 'self-end bg-primary text-white' : 'self-start border border-border bg-white',
      )}
    >
      <span className="sr-only">
        {message.mine === undefined
          ? SENDERS[message.from]
          : mine
            ? 'You:'
            : message.from === 'support'
              ? SENDERS.support
              : 'Customer:'}
      </span>
      {message.sender && (
        <p className={cn('font-semibold', mine ? 'text-white' : 'text-ink')}>{message.sender}</p>
      )}
      {message.text && (
        <p className={cn('text-control wrap-anywhere whitespace-pre-line', !mine && 'text-ink')}>
          {message.text}
        </p>
      )}
      {message.image && (
        <AppImage src={message.image} alt="Photo" className="h-44 w-60 max-w-full rounded-md" />
      )}
      {message.voice && <VoiceNotePlayer {...message.voice} className="w-60 max-w-full" />}
      <span
        className={cn(
          'flex items-center gap-1 text-footer',
          mine ? 'self-end text-white/80' : 'text-muted',
        )}
      >
        <time dateTime={message.sentAt}>
          {withDay && !isTodayDate(message.sentAt) && `${formatWeekday(message.sentAt)} `}
          {formatClock(new Date(message.sentAt))}
        </time>
        {mine && message.read !== undefined && <ReadMark read={message.read} />}
      </span>
    </li>
  );
}
