import { Card, LinkRow } from '@/components/ui';
import { NOTIFICATION_ICONS } from '@/constants/notificationIcons';
import { cn } from '@/utils/cn';
import { formatAgo } from '@/utils/format';

/** `highlight` tints unread rows instead of showing a dot. */
export function NotificationRow({ notification, onOpen, highlight = false }) {
  const { icon, tone } = NOTIFICATION_ICONS[notification.icon] ?? NOTIFICATION_ICONS.job;
  const time = formatAgo(notification.at);
  const unread = notification.unread;
  return (
    <li>
      <LinkRow
        to={notification.to}
        onClick={() => onOpen(notification)}
        icon={icon}
        tone={tone}
        highlight={highlight && unread}
        title={notification.title}
        description={
          <>
            {notification.text}
            <time dateTime={notification.at} className="block text-footer sm:hidden">
              {time}
            </time>
          </>
        }
        aside={
          <>
            {unread &&
              (highlight ? (
                <span className="sr-only">New</span>
              ) : (
                <span className="size-2 rounded-full bg-primary">
                  <span className="sr-only">New</span>
                </span>
              ))}
            <time dateTime={notification.at} className="hidden sm:inline">
              {time}
            </time>
          </>
        }
      />
    </li>
  );
}

/** Notifications under a heading ("Today", "Earlier"); `overline` sets it in small caps. */
export function NotificationGroup({ title, notifications, onOpen, overline = false, highlight }) {
  if (!notifications.length) return null;
  return (
    <Card
      rounded="xl"
      as="section"
      className={cn('flex flex-col p-4 sm:p-6', overline ? 'gap-3' : 'gap-5')}
    >
      <h2
        className={overline ? 'text-overline text-muted uppercase' : 'text-lead font-bold text-ink'}
      >
        {title}
      </h2>
      <ul className={cn('flex flex-col', overline ? 'gap-3' : 'gap-4')}>
        {notifications.map((notification) => (
          <NotificationRow
            key={notification.id}
            notification={notification}
            onOpen={onOpen}
            highlight={highlight}
          />
        ))}
      </ul>
    </Card>
  );
}
