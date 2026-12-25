import { Fragment, useEffect, useRef } from 'react';
import { cn } from '@/utils/cn';
import { dayLabel } from '@/utils/format';
import ChatMessage from './ChatMessage';

/** Stays at the newest message. `renderSpecial(message)` may return a custom <li>. */
export default function ChatThread({
  messages,
  renderSpecial,
  emptyText,
  daySeparators = false,
  hiddenNote,
  withDay,
  tone = 'canvas',
  typing,
}) {
  const list = useRef(null);
  const lastId = messages.at(-1)?.id;

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [lastId, typing]);

  return (
    <ul
      ref={list}
      role="log"
      aria-label="Messages"
      className={cn(
        'flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto p-4 sm:px-6 sm:py-5',
        tone === 'white' ? 'bg-white' : 'bg-canvas',
      )}
    >
      {messages.length === 0 && (
        <li className="m-auto text-center text-sm text-muted">{emptyText}</li>
      )}
      {messages.map((message, index) => {
        const day = daySeparators && dayLabel(message.sentAt);
        const newDay = day && (index === 0 || dayLabel(messages[index - 1].sentAt) !== day);
        const bubble = renderSpecial?.(message) ?? (
          <ChatMessage
            key={message.id}
            message={message}
            hiddenNote={hiddenNote}
            withDay={withDay}
          />
        );
        return newDay ? (
          <Fragment key={message.id}>
            <li className="self-center text-sm text-muted">{day}</li>
            {bubble}
          </Fragment>
        ) : (
          bubble
        );
      })}
      {typing && (
        <li
          role="status"
          className="self-start rounded-lg border border-border bg-white px-4 py-3 text-sm text-muted"
        >
          {typing}
        </li>
      )}
    </ul>
  );
}
