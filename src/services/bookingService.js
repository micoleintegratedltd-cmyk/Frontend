import { api, isMocked, mockResponse, mockError } from './api';
import { bookingFromJob, getJob, getJobsOf, quoteFromJob, visitWindow } from './adapters/jobs';
import searchMock from '@/mocks/search.json';
import {
  createMockBooking,
  mockBookings,
  saveMockBooking,
  visitDays,
  VISIT_TIMES,
} from '@/mocks/bookingStore';
import { findMockPayment, saveMockPayment } from '@/mocks/paymentStore';
import { findMockProject, withLabels } from '@/mocks/projectStore';
import { findMockProvider } from '@/mocks/providerCatalog';
import { answerMockChanges, bookingIdOf, findMockQuote, toQuote } from '@/mocks/quoteStore';

/** Booking `status`: "requested" | "booked" | "new-time" | "declined". */

const USE_MOCKS = isMocked('booking');

const quoteSummary = (quote) => ({
  id: quote.id,
  stage: quote.stage,
  escrow: quote.total,
  transportFee: quote.transportFee,
  revisionStatus: quote.revision?.status ?? null,
});

/** Stored mock booking → the API shape, with its project and provider. */
function toBooking({ projectId, providerId, quoteId, ...booking }) {
  const project = withLabels(findMockProject(projectId));
  const provider = findMockProvider(providerId);
  const category = searchMock.categories.find((item) => item.id === provider.category);
  return {
    ...booking,
    quote: quoteSummary(toQuote(findMockQuote(quoteId))),
    project: {
      id: project.id,
      title: project.title,
      category: project.category,
      addressLabel: project.addressLabel,
      area: project.area,
      requestedFrom: project.requestedFrom ?? null,
    },
    provider: {
      id: provider.id,
      name: provider.name,
      shortName: provider.shortName,
      image: provider.image,
      type: provider.type,
      trade: provider.trade,
      rating: provider.rating,
      jobs: provider.jobs,
      noun: category.noun,
    },
  };
}

function updateMockBooking(id, changes) {
  const booking = { ...mockBookings()[id], suggestedAt: null, note: null, ...changes };
  saveMockBooking(booking);
  return mockResponse(toBooking(booking), 500);
}

export async function getVisitOptions({ providerId }) {
  if (USE_MOCKS) {
    const nextAvailable = findMockProvider(providerId)?.nextAvailable ?? null;
    return mockResponse({ days: visitDays(), times: VISIT_TIMES, nextAvailable }, 150);
  }

  // No endpoint for open slots: working days and hours are offered, with the provider's next opening.
  const { data } = await api.get(`/discovery/providers/${providerId}`);
  const next = data.availability?.nextAvailable?.at;
  return { days: visitDays(), times: VISIT_TIMES, nextAvailable: next ? next.slice(0, 16) : null };
}

export async function getVisitBooking({ quoteId }) {
  if (USE_MOCKS) {
    const stored = findMockQuote(quoteId);
    if (!stored) {
      return mockError('We couldn’t find this quote.', {
        status: 404,
        data: { code: 'NOT_FOUND' },
      });
    }
    const quote = toQuote(stored);
    return mockResponse(
      { quote, address: quote.project.addressLabel, days: visitDays(10), times: VISIT_TIMES },
      150,
    );
  }

  const job = await getJob(quoteId);
  const address = job.project.address ?? job.project.location ?? {};
  return {
    quote: quoteFromJob(job),
    address: address.line ? `${address.line}, ${address.area}` : (address.area ?? ''),
    days: visitDays(10),
    times: VISIT_TIMES,
  };
}

/** Suggest a visit time for a paid quote. `visitAt` = "YYYY-MM-DDTHH:MM". Returns the booking. */
export async function requestVisit({ quoteId, visitAt, note }) {
  if (USE_MOCKS) {
    const quote = findMockQuote(quoteId);
    if (toQuote(quote).stage !== 'book-visit') {
      return mockError('This visit is already booked.', {
        status: 409,
        data: { code: 'ALREADY_BOOKED' },
      });
    }
    const booking = createMockBooking({
      id: bookingIdOf(quote),
      quoteId,
      projectId: quote.projectId,
      providerId: quote.providerId,
      visitAt,
      note: note || null,
    });
    // The provider can't come: the escrow is refunded in full.
    if (booking.status === 'declined') {
      saveMockPayment({ ...findMockPayment(quoteId), status: 'refunded' });
    }
    return mockResponse(toBooking(booking), 600);
  }

  const { data } = await api.post(`/jobs/${quoteId}/visits`, {
    ...visitWindow(visitAt),
    note: note || null,
  });
  return bookingFromJob(data);
}

export async function getBooking({ id }) {
  if (USE_MOCKS) {
    answerMockChanges();
    const booking = mockBookings()[id];
    if (!booking) {
      return mockError('We couldn’t find this booking.', {
        status: 404,
        data: { code: 'NOT_FOUND' },
      });
    }
    return mockResponse(toBooking(booking), 150);
  }

  return bookingFromJob(await getJob(id));
}

/** Booking tab: every visit for one project, newest first. */
export async function getProjectBookings({ projectId }) {
  if (USE_MOCKS) {
    answerMockChanges();
    return mockResponse(
      Object.values(mockBookings())
        .filter((booking) => booking.projectId === projectId)
        .reverse()
        .map(toBooking),
      150,
    );
  }

  const jobs = await getJobsOf(projectId);
  const full = await Promise.all(jobs.map((job) => getJob(job.id)));
  return full
    .filter((job) => job.visit?.proposals?.length || job.visit?.startsAt)
    .map(bookingFromJob);
}

/** Accept the time the provider suggested. Returns the booking. */
export async function acceptSuggestedTime(id) {
  if (USE_MOCKS) {
    const { suggestedAt } = mockBookings()[id];
    return updateMockBooking(id, {
      status: 'booked',
      visitAt: suggestedAt,
      acceptedBy: 'customer',
      bookedAt: new Date().toISOString(),
    });
  }

  const booking = bookingFromJob(await getJob(id));
  if (!booking.pendingProposalId) {
    throw Object.assign(new Error('There’s no new time to accept any more.'), {
      data: { code: 'NO_PROPOSAL' },
    });
  }
  const { data } = await api.post(`/jobs/${id}/visits/${booking.pendingProposalId}/accept`);
  return bookingFromJob(data);
}

/** Suggest another time (mock mode: the provider accepts it). Returns the booking. */
export async function suggestTime({ id, visitAt }) {
  if (USE_MOCKS) {
    return updateMockBooking(id, {
      status: 'booked',
      visitAt,
      acceptedBy: 'provider',
      bookedAt: new Date().toISOString(),
    });
  }

  const { data } = await api.post(`/jobs/${id}/visits`, visitWindow(visitAt));
  return bookingFromJob(data);
}
