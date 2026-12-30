import NotificationsView from '@/components/notifications/NotificationsView';
import { useCustomer } from '@/hooks/useCustomer';
import { ROUTES } from '@/routes/paths';
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/services/notificationService';

const TABS = [
  { value: 'all', label: 'All' },
  { value: 'projects', label: 'Projects & providers' },
  { value: 'quotes', label: 'Quotes' },
  { value: 'bookings', label: 'Bookings' },
  { value: 'payments', label: 'Payments' },
];

/** Notifications: Today and Earlier, filtered by the tabs (?tab=). */
export default function NotificationsPage() {
  const { refreshCounts } = useCustomer();
  return (
    <NotificationsView
      description="Bookings, quotes and payments."
      tabs={TABS}
      load={getNotifications}
      markRead={markNotificationRead}
      markAllRead={markAllNotificationsRead}
      onChange={refreshCounts}
      homeTo={ROUTES.dashboard}
    />
  );
}
