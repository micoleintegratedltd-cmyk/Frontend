import { cn } from '@/utils/cn';
import ChatComposer from './ChatComposer';
import ChatThread from './ChatThread';

/** Header, thread and composer. Set its display and height with className. */
export default function ChatPanel({
  header,
  messages,
  renderSpecial,
  emptyText,
  daySeparators,
  hiddenNote,
  withDay,
  tone,
  notice,
  typing,
  onSend,
  onTyping,
  className,
}) {
  return (
    <div className={cn('min-w-0 flex-col', className)}>
      <div className="flex items-center justify-between gap-3 border-b border-border p-4 sm:px-6">
        {header}
      </div>
      {notice}
      <ChatThread
        messages={messages}
        emptyText={emptyText}
        renderSpecial={renderSpecial}
        daySeparators={daySeparators}
        hiddenNote={hiddenNote}
        withDay={withDay}
        tone={tone}
        typing={typing}
      />
      <ChatComposer onSend={onSend} onTyping={onTyping} />
    </div>
  );
}
