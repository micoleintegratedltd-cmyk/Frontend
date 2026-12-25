import { Link } from 'react-router';
import ChatAvatar from './ChatAvatar';
import { cn } from '@/utils/cn';
import { formatRecent } from '@/utils/format';
import { messageUrl } from '@/utils/messageLinks';

// `open`: "always", "desktop" (the default conversation, shown beside the list only on lg) or false.
function ConversationRow({ conversation, open, linkTo, unreadCount }) {
  const { name, image, initials, last, unread } = conversation;
  return (
    <li>
      <Link
        to={linkTo(conversation.id)}
        aria-current={open === 'always' ? 'true' : undefined}
        className={cn(
          'flex items-center gap-2.5 rounded-lg p-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          open === 'always' && 'bg-primary-soft',
          open === 'desktop' && 'hover:bg-surface lg:bg-primary-soft',
          !open && 'hover:bg-surface',
        )}
      >
        <ChatAvatar
          image={image}
          initials={initials}
          tone={conversation.avatarTone}
          className="size-10 text-sm"
        />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-baseline justify-between gap-3">
            <span className="truncate font-bold text-ink">{name}</span>
            {last && (
              <time dateTime={last.sentAt} className="shrink-0 text-footer text-muted">
                {formatRecent(last.sentAt)}
              </time>
            )}
          </span>
          <span className="flex items-center gap-2">
            <span
              className={cn(
                'truncate text-sm',
                unreadCount && unread > 0 ? 'font-semibold text-ink' : 'text-body',
              )}
            >
              {last ? `${last.mine ? 'You: ' : ''}${last.text}` : 'No messages yet'}
            </span>
            {unread > 0 &&
              (unreadCount ? (
                <span className="ml-auto flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-footer font-bold text-white">
                  {unread}
                  <span className="sr-only"> unread</span>
                </span>
              ) : (
                <span className="ml-auto size-2 shrink-0 rounded-full bg-primary">
                  <span className="sr-only">{unread} unread</span>
                </span>
              ))}
          </span>
        </span>
      </Link>
    </li>
  );
}

/** Newest first. With `openOnDesktopOnly` the open row is highlighted on lg only. */
export default function ConversationList({
  conversations,
  openId,
  openOnDesktopOnly,
  emptyText = 'No conversations yet.',
  linkTo = messageUrl,
  unreadCount = false,
  children,
  className,
}) {
  return (
    <nav
      aria-label="Conversations"
      className={cn('min-h-0 flex-col overflow-y-auto p-3', className)}
    >
      {children}
      {conversations.length === 0 ? (
        <p className="p-4 text-sm text-muted">{emptyText}</p>
      ) : (
        <ul className="flex flex-col gap-1">
          {conversations.map((conversation) => (
            <ConversationRow
              key={conversation.id}
              conversation={conversation}
              open={conversation.id === openId && (openOnDesktopOnly ? 'desktop' : 'always')}
              linkTo={linkTo}
              unreadCount={unreadCount}
            />
          ))}
        </ul>
      )}
    </nav>
  );
}
