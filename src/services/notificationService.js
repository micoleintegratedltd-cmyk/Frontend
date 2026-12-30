import { api, isMocked, mockResponse } from './api';
import { ROUTES } from '@/routes/paths';

const USE_MOCKS = isMocked('notification');

// API notification types → tab and icon. Unknown types fall back to the project tab.
const TYPES = [
  [/dispute/, 'projects', 'dispute'],
  [/report/, 'projects', 'report'],
  [/review/, 'projects', 'review'],
  [/payment|escrow|payout|refund|top_up/, 'payments', 'escrow'],
  [/transfer/, 'payments', 'transfer'],
  [/quote/, 'quotes', 'quote'],
  [/visit|booking/, 'bookings', 'booking'],
  [/complet|done/, 'projects', 'done'],
  [/request|match|provider/, 'projects', 'providers'],
];

function targetOf(type, data = {}) {
  if (data.disputeId) return ROUTES.dispute.replace(':id', data.disputeId);
  // A short payment is paid again from the quote's payment screen.
  if (data.jobId && /payment_short/.test(type)) return ROUTES.quotePay.replace(':id', data.jobId);
  // Quotes and visits live on the job: its id opens them.
  if (data.jobId && /quote/.test(type)) return ROUTES.quote.replace(':id', data.jobId);
  if (data.jobId && /visit/.test(type)) return ROUTES.booking.replace(':id', data.jobId);
  if (data.jobId) return ROUTES.job.replace(':id', data.jobId);
  if (data.projectId) return ROUTES.project.replace(':id', data.projectId);
  if (data.conversationId) return ROUTES.messages;
  return ROUTES.notifications;
}

function fromApi(notification) {
  const [, category, icon] = TYPES.find(([pattern]) => pattern.test(notification.type)) ?? [
    null,
    'projects',
    'providers',
  ];
  return {
    id: notification.id,
    category,
    icon,
    title: notification.title,
    text: notification.body,
    at: notification.createdAt,
    unread: !notification.read,
    to: targetOf(notification.type, notification.data),
  };
}

/** Every notification, newest first. */
export async function getNotifications() {
  if (USE_MOCKS) {
    const { mockNotifications } = await import('@/mocks/notificationStore');
    return mockResponse(mockNotifications(), 200);
  }

  const { data } = await api.get('/notifications', { params: { limit: 100 } });
  return data.map(fromApi);
}

/** The customer opened one notification. */
export async function markNotificationRead({ id }) {
  if (USE_MOCKS) {
    const { markMockNotificationRead } = await import('@/mocks/notificationStore');
    markMockNotificationRead(id);
    return mockResponse(null, 0);
  }

  await api.post(`/notifications/${id}/read`);
  return null;
}

/** "Mark all as read". */
export async function markAllNotificationsRead() {
  if (USE_MOCKS) {
    const { markAllMockNotificationsRead } = await import('@/mocks/notificationStore');
    markAllMockNotificationsRead();
    return mockResponse(null, 200);
  }

  await api.post('/notifications/read-all');
  return null;
}
