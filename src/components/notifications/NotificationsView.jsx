import { useState } from 'react';
import { BellOff, CircleCheck } from 'lucide-react';
import { useSearchParams } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import { Button, Card, LoadError, Tabs, TextLink } from '@/components/ui';
import { useNotificationUpdates } from '@/hooks/useLive';
import { useServiceData } from '@/hooks/useServiceData';
import { isTodayDate } from '@/utils/format';
import { NotificationGroup } from './NotificationList';

/** `tabs` filter by each notification’s `category` (?tab=). */
export default function NotificationsView({
  description,
  tabs,
  load,
  markRead,
  markAllRead,
  onChange,
  homeTo,
}) {
  const [params, setParams] = useSearchParams();
  const { data: notifications, error, reload } = useServiceData(load);
  useNotificationUpdates(reload);
  const [markingAll, setMarkingAll] = useState(false);
  const tab = tabs.some((item) => item.value === params.get('tab')) ? params.get('tab') : 'all';

  if (error && !notifications) {
    return (
      <LoadError title="We couldn’t load your notifications" error={error}>
        <TextLink to={homeTo}>Back to home</TextLink>
      </LoadError>
    );
  }
  if (!notifications) return <PageLoader />;

  const shown = notifications.filter((item) => tab === 'all' || item.category === tab);
  const today = shown.filter((item) => isTodayDate(item.at));
  const earlier = shown.filter((item) => !isTodayDate(item.at));
  const unread = notifications.some((item) => item.unread);

  const openNotification = ({ id, unread: isUnread }) => {
    if (isUnread) markRead({ id }).then(onChange);
  };

  const markAll = async () => {
    setMarkingAll(true);
    await markAllRead();
    setMarkingAll(false);
    reload();
    onChange();
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl sm:text-h1">Notifications</h1>
          <p>{description}</p>
        </div>
        <Button
          variant="secondary"
          leftIcon={<CircleCheck />}
          onClick={markAll}
          loading={markingAll}
          disabled={!unread}
          className="self-start sm:self-auto"
        >
          Mark all as read
        </Button>
      </div>
      <Tabs
        label="Notification type"
        tabs={tabs}
        current={tab}
        onChange={(value) => setParams(value === 'all' ? {} : { tab: value }, { replace: true })}
      />
      {shown.length === 0 ? (
        <Card rounded="xl" className="flex flex-col items-center gap-3 px-6 py-12 text-center">
          <BellOff className="size-8 text-muted" aria-hidden="true" />
          <p className="font-semibold text-ink">No notifications here yet</p>
          <p className="text-sm text-muted">We’ll let you know when something changes.</p>
        </Card>
      ) : (
        <>
          <NotificationGroup title="Today" notifications={today} onOpen={openNotification} />
          <NotificationGroup title="Earlier" notifications={earlier} onOpen={openNotification} />
        </>
      )}
    </div>
  );
}
