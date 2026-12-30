import { api, isMocked, mockResponse, mockError } from './api';
import { getJob, quoteFromJob, quoteFromListItem } from './adapters/jobs';
import { isOpenQuote } from '@/constants/quoteStatus';
import { findMockPayment, saveMockPayment } from '@/mocks/paymentStore';
import { findMockProject, setMockProjectStatus } from '@/mocks/projectStore';
import {
  answerMockChanges,
  findMockQuote,
  mockQuotes,
  toQuote,
  updateMockQuote,
} from '@/mocks/quoteStore';

/** Rejecting the revised quote pays the transport fare from escrow and refunds the rest. */

const USE_MOCKS = isMocked('quote');

const notFound = () =>
  mockError('We couldn’t find this quote.', { status: 404, data: { code: 'NOT_FOUND' } });

/** Mock only: why the quote can't be accepted, changed or rejected any more (or null). */
function mockClosedError(quote) {
  if (findMockProject(quote.projectId).status === 'closed') {
    return mockError('This project is closed.', { status: 409, data: { code: 'PROJECT_CLOSED' } });
  }
  if (!isOpenQuote(quote)) {
    return mockError('This quote has already been answered.', {
      status: 409,
      data: { code: 'ALREADY_ANSWERED' },
    });
  }
  return null;
}

/** All the customer's quotes, across projects. */
export async function getQuotes() {
  if (USE_MOCKS) {
    answerMockChanges();
    return mockResponse(mockQuotes().map(toQuote), 250);
  }

  const { data } = await api.get('/jobs', { params: { status: 'all' } });
  return data.map(quoteFromListItem);
}

const REJECT_REASONS = {
  price: 'too_expensive',
  'other-provider': 'found_someone_else',
  'not-needed': 'changed_my_mind',
};

/** The latest version's API id (quotes are answered by id). */
async function latestQuoteId(jobId) {
  const job = await getJob(jobId);
  return job.quotes.at(-1)?.id;
}

export async function getQuote({ id }) {
  if (USE_MOCKS) {
    answerMockChanges();
    const quote = findMockQuote(id);
    return quote ? mockResponse(toQuote(quote), 200) : notFound();
  }

  return quoteFromJob(await getJob(id));
}

/** Accept the initial quote; payment into escrow comes next. Returns the quote. */
export async function acceptQuote(id) {
  if (USE_MOCKS) {
    const quote = findMockQuote(id);
    const closed = mockClosedError(quote);
    if (closed) return closed;
    const { projectId, workAt, expiresAt } = quote;
    const other = mockQuotes().find(
      (item) => item.projectId === projectId && item.id !== id && item.status === 'accepted',
    );
    if (other) {
      return mockError('You already accepted another quote for this project.', {
        status: 409,
        data: { code: 'ALREADY_ACCEPTED', quoteId: other.id },
      });
    }
    const accepted = updateMockQuote(id, { status: 'accepted', workAt, expiresAt });
    return mockResponse(toQuote(accepted), 600);
  }

  const { data } = await api.post(`/jobs/${id}/quotes/${await latestQuoteId(id)}/accept`);
  return quoteFromJob(data);
}

/** Changes apply to the open version: the initial quote, or the revised one. */
export async function requestChanges({ id, lineIds, note }) {
  if (USE_MOCKS) {
    const quote = findMockQuote(id);
    const changes = { lineIds, note, sentAt: new Date().toISOString() };
    if (quote.visitRevision?.status === 'pending') {
      const visitRevision = { ...quote.visitRevision, status: 'changes-requested', changes };
      return mockResponse(toQuote(updateMockQuote(id, { visitRevision })), 600);
    }
    const closed = mockClosedError(quote);
    if (closed) return closed;
    return mockResponse(
      toQuote(updateMockQuote(id, { status: 'changes-requested', changes })),
      600,
    );
  }

  const { data } = await api.post(`/jobs/${id}/quotes/${await latestQuoteId(id)}/request-changes`, {
    lines: lineIds.filter((lineId) => lineId !== 'materials'),
    note,
  });
  return quoteFromJob(data);
}

/** Nothing is paid: the provider hasn’t visited yet. */
export async function rejectQuote({ id, reason, note }) {
  if (USE_MOCKS) {
    const quote = findMockQuote(id);
    const closed = mockClosedError(quote);
    if (closed) return closed;
    const rejection = { reason, note, rejectedAt: new Date().toISOString() };
    const rejected = updateMockQuote(id, { status: 'rejected', rejection });
    setMockProjectStatus(quote.projectId, 'closed');
    return mockResponse(toQuote(rejected), 900);
  }

  const { data } = await api.post(`/jobs/${id}/quotes/${await latestQuoteId(id)}/reject`, {
    reason: REJECT_REASONS[reason] ?? 'other',
    note: note || null,
  });
  return quoteFromJob(data);
}

/** Mock only: why the revised quote can't be answered now (or null). */
function mockRevisionError(quote) {
  if (quote.visitRevision?.status === 'pending') return null;
  return mockError('This revised quote has already been answered.', {
    status: 409,
    data: { code: 'ALREADY_ANSWERED' },
  });
}

/** Accept the revised quote; the top-up into escrow comes next. Returns the quote. */
export async function acceptRevision(id) {
  if (USE_MOCKS) {
    const quote = findMockQuote(id);
    const answered = mockRevisionError(quote);
    if (answered) return answered;
    const visitRevision = {
      ...quote.visitRevision,
      status: 'accepted',
      acceptedAt: new Date().toISOString(),
    };
    return mockResponse(toQuote(updateMockQuote(id, { visitRevision })), 600);
  }

  const { data } = await api.post(`/jobs/${id}/quotes/${await latestQuoteId(id)}/accept`);
  return quoteFromJob(data);
}

export async function rejectRevision({ id, reason, note }) {
  if (USE_MOCKS) {
    const quote = findMockQuote(id);
    const answered = mockRevisionError(quote);
    if (answered) return answered;
    const visitRevision = {
      ...quote.visitRevision,
      status: 'rejected',
      reason,
      note,
      rejectedAt: new Date().toISOString(),
    };
    saveMockPayment({ ...findMockPayment(id), status: 'refunded' });
    setMockProjectStatus(quote.projectId, 'closed');
    return mockResponse(toQuote(updateMockQuote(id, { visitRevision })), 900);
  }

  const { data } = await api.post(`/jobs/${id}/quotes/${await latestQuoteId(id)}/reject`, {
    reason: REJECT_REASONS[reason] ?? 'other',
    note: note || null,
  });
  return quoteFromJob(data);
}
