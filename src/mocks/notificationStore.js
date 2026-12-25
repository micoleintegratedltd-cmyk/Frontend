import { generatePath } from 'react-router';
import { mockBookings } from './bookingStore';
import { findMockDispute, findMockReport } from './disputeStore';
import { findMockJob, findMockJobForQuote } from './jobStore';
import { withMockDates } from './mockDates';
import { getMockState, setMockState } from './mockState';
import notificationsJson from './notifications.json';
import { findMockPayment, mockPaymentList } from './paymentStore';
import { findMockProvider } from './providerCatalog';
import { findMockQuote } from './quoteStore';
import { ROUTES } from '@/routes/paths';
import { formatCurrency, formatDayHour, formatShortDate } from '@/utils/format';

const seeds = withMockDates(notificationsJson.notifications);
const readState = () => getMockState().notifications ?? { read: {}, readAllAt: null };

const path = (route, id) => generatePath(route, { id });
const quotePage = (quoteId) => path(ROUTES.quote, quoteId);

// Where a sample goes: the screen for that item as it is now.
const TARGETS = {
  'job-done': ({ quoteId }) => {
    const job = findMockJobForQuote(quoteId);
    return job ? path(ROUTES.jobComplete, job.id) : quotePage(quoteId);
  },
  quote: ({ id }) => quotePage(id),
  project: ({ id }) => path(ROUTES.project, id),
  booking: ({ id, quoteId }) =>
    mockBookings()[id] ? path(ROUTES.booking, id) : quotePage(quoteId),
  payment: ({ quoteId, projectId }) =>
    findMockPayment(quoteId)
      ? path(ROUTES.quotePayDone, quoteId)
      : `${path(ROUTES.project, projectId)}?tab=payments`,
  review: ({ jobId }) => path(ROUTES.jobReview, jobId),
};

function fillSample({ text, target }) {
  const quote = target.type === 'quote' && findMockQuote(target.id);
  const job = target.jobId && findMockJob(target.jobId);
  return text
    .replace('{workAt}', quote ? formatDayHour(quote.workAt) : '')
    .replace('{completedAt}', job ? formatShortDate(job.confirmedAt ?? job.doneAt) : '');
}

const fromSample = (sample) => ({
  id: sample.id,
  category: sample.category,
  icon: sample.icon,
  title: sample.title,
  text: fillSample(sample),
  at: sample.at,
  isNew: sample.unread,
  to: TARGETS[sample.target.type](sample.target),
});

const providerOfJob = (jobId) => findMockProvider(findMockJob(jobId).providerId);

/** Escrow payments and bank transfers the customer made. */
const paymentEvents = () =>
  mockPaymentList().map((payment) => ({
    id: `payment-${payment.id}`,
    category: 'payments',
    icon: payment.status === 'held' ? 'escrow' : 'transfer',
    title: payment.status === 'held' ? 'Escrow funded' : 'Bank transfer sent',
    text:
      payment.status === 'held'
        ? `${formatCurrency(payment.amount)} held securely`
        : `We’re confirming your ${formatCurrency(payment.amount)} transfer`,
    at: payment.paidAt,
    to: path(ROUTES.quotePayDone, payment.quoteId),
  }));

// A sample already says Chidi's job (from QT-77120) is done.
const sampleDoneQuotes = seeds
  .filter((seed) => seed.target.type === 'job-done')
  .map((seed) => seed.target.quoteId);

/** Jobs the provider marked done while the customer was using the app. */
const jobEvents = () =>
  Object.values(getMockState().jobs ?? {})
    .filter((job) => job.status === 'awaiting-confirmation' && job.doneAt)
    .filter((job) => !sampleDoneQuotes.includes(job.quoteId))
    .map((job) => ({
      id: `job-done-${job.id}`,
      category: 'projects',
      icon: 'done',
      title: `${findMockProvider(job.providerId).shortName} marked your job as done`,
      text: 'Confirm completion to release escrow',
      at: job.doneAt,
      to: path(ROUTES.jobComplete, job.id),
    }));

/** Provider replies to disputes the customer raised. */
const disputeEvents = () =>
  Object.keys(getMockState().disputes ?? {})
    .map(findMockDispute)
    .filter((dispute) => dispute?.providerRespondedAt)
    .map((dispute) => ({
      id: `dispute-reply-${dispute.id}`,
      category: 'projects',
      icon: 'dispute',
      title: `${providerOfJob(dispute.jobId).name} replied to your dispute`,
      text: `Case #${dispute.id} · AskMico is reviewing`,
      at: dispute.providerRespondedAt,
      to: path(ROUTES.dispute, dispute.id),
    }));

/** Extra-money reports AskMico has resolved. */
const reportEvents = () =>
  Object.keys(getMockState().reports ?? {})
    .map(findMockReport)
    .filter((report) => report?.status === 'resolved')
    .map((report) => ({
      id: `report-${report.id}`,
      category: 'projects',
      icon: 'report',
      title: 'Your report was resolved',
      text: `Case ${report.id} · ${providerOfJob(report.jobId).name}`,
      at: report.decidedAt,
      to: path(ROUTES.report, report.id),
    }));

/** Every notification, newest first: { id, category, icon, title, text, at, unread, to }. */
export function mockNotifications() {
  const { read, readAllAt } = readState();
  const events = [paymentEvents, jobEvents, disputeEvents, reportEvents]
    .flatMap((make) => make())
    .map((event) => ({ ...event, isNew: true }));
  return [...events, ...seeds.map(fromSample)]
    .map(({ isNew, ...notification }) => ({
      ...notification,
      unread:
        isNew &&
        !read[notification.id] &&
        (!readAllAt || new Date(notification.at) > new Date(readAllAt)),
    }))
    .sort((a, b) => new Date(b.at) - new Date(a.at));
}

export function markMockNotificationRead(id) {
  const state = readState();
  setMockState({ notifications: { ...state, read: { ...state.read, [id]: true } } });
}

export function markAllMockNotificationsRead() {
  setMockState({ notifications: { read: {}, readAllAt: new Date().toISOString() } });
}

export const totalMockUnreadNotifications = () =>
  mockNotifications().filter((notification) => notification.unread).length;
