import quotesJson from './quotes.json';
import { mockBookings } from './bookingStore';
import { withMockDates } from './mockDates';
import { getMockState, setMockState } from './mockState';
import { findMockPayment } from './paymentStore';
import { findMockProject, withLabels } from './projectStore';
import { findMockProvider, mockBookingTriggers } from './providerCatalog';

/** A request sent becomes a quote a few seconds later; customer actions are saved by id. */
const samples = withMockDates(quotesJson.quotes);
const QUOTE_AFTER_MS = 5000;
const REVISE_AFTER_MS = 5000;
const AFTER_VISIT_MS = quotesJson.afterVisitSeconds * 1000;

const savedQuotes = () => getMockState().quotes ?? {};
const savedRequests = () => getMockState().quoteRequests ?? {};
const sumOf = (lines) => lines.reduce((total, line) => total + (line.removed ? 0 : line.amount), 0);
const since = (iso) => Date.now() - new Date(iso).getTime();

function addDays(iso, days) {
  const date = new Date(iso);
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

/** Store a request; the provider answers it with an initial quote. */
export function createMockQuoteRequest({ projectId, providerId, preferredAt }) {
  const id = `QT-${Date.now().toString().slice(-5)}`;
  const request = { id, projectId, providerId, preferredAt, requestedAt: new Date().toISOString() };
  setMockState({ quoteRequests: { ...savedRequests(), [id]: request } });
  return request;
}

/** A request, answered with a quote made from the provider's starting price after a few seconds. */
function fromRequest(request) {
  const project = findMockProject(request.projectId);
  const { priceFrom } = findMockProvider(request.providerId);
  const base = {
    id: request.id,
    projectId: request.projectId,
    providerId: request.providerId,
    service: project.service ?? project.title,
    status: 'requested',
  };
  const answered =
    request.providerId !== mockBookingTriggers.noReplyYet &&
    since(request.requestedAt) > QUOTE_AFTER_MS;
  if (!answered) return base;
  return {
    ...base,
    status: 'received',
    duration: '1 day',
    workAt: request.preferredAt,
    expiresAt: addDays(request.requestedAt, 2),
    materials: [
      { id: 'parts', label: 'Parts and materials', detail: 'As listed in your request', qty: 1 },
    ],
    work: [
      { id: 'workmanship', label: 'Workmanship', detail: '1 day', amount: priceFrom },
      { id: 'transport', label: 'Transport fare', amount: 300000 },
    ],
  };
}

/** Every quote in stored form (ids instead of project and provider), newest first. */
export function mockQuotes() {
  const saved = savedQuotes();
  const requested = Object.values(savedRequests()).reverse().map(fromRequest);
  return [...requested, ...samples].map((quote) => ({
    version: 1,
    ...quote,
    ...saved[quote.id],
  }));
}

export const findMockQuote = (id) => mockQuotes().find((quote) => quote.id === id);

/** The quote for one project and provider. */
export const findMockQuoteFor = ({ projectId, providerId }) =>
  mockQuotes().find((quote) => quote.projectId === projectId && quote.providerId === providerId);

export function updateMockQuote(id, changes) {
  setMockState({ quotes: { ...savedQuotes(), [id]: { ...savedQuotes()[id], ...changes } } });
  return findMockQuote(id);
}

export const quoteTotal = ({ work = [] }) => sumOf(work);

/** The booking number the site visit gets (shown from the payment screens on). */
export const bookingIdOf = (quote) => quote.bookingId ?? `BK-${quote.id.replace(/\D/g, '')}`;

/** The site visit booked for a quote (after it's paid), or null. */
export const visitOf = (quote) =>
  Object.values(mockBookings()).find((booking) => booking.quoteId === quote.id) ?? null;

const joinLabels = (labels) => new Intl.ListFormat('en-GB').format(labels);

/** 10% off the lines the customer ticked (workmanship when they only chatted). */
function discountLines(lines, lineIds = ['workmanship']) {
  const chosen = lines.filter((line) => lineIds.includes(line.id) && !line.removed);
  const ticked = chosen.length ? chosen : lines.filter((line) => line.id === 'workmanship');
  const text = joinLabels(ticked.map((line) => line.label.toLowerCase()));
  return {
    note: `${text[0].toUpperCase()}${text.slice(1)} lowered.`,
    amounts: Object.fromEntries(
      ticked.map((line) => [line.id, Math.floor((line.amount * 0.9) / 100) * 100]),
    ),
    removed: [],
  };
}

const reviseLines = (lines, revision) =>
  lines.map((line) => ({
    ...line,
    amount: revision.amounts?.[line.id] ?? line.amount,
    removed: line.removed || (revision.removed ?? []).includes(line.id),
  }));

/** The provider sends a new version of the initial quote: the sample's revision, then discounts. */
export function reviseMockQuote(id) {
  const quote = findMockQuote(id);
  const revision =
    (quote.version === 1 && quote.revision) || discountLines(quote.work, quote.changes?.lineIds);
  return updateMockQuote(id, {
    status: 'revised',
    version: quote.version + 1,
    originalTotal: quote.originalTotal ?? quoteTotal(quote),
    previousTotal: quoteTotal(quote),
    changeNote: revision.note,
    work: reviseLines(quote.work, revision),
  });
}

/** After the visit: the sample's revised quote, or the provider keeps the quote. */
function answerVisit(quote) {
  const sample = quote.afterVisit;
  if (!sample) return updateMockQuote(quote.id, { keptAt: new Date().toISOString() });
  return updateMockQuote(quote.id, {
    visitRevision: {
      status: 'pending',
      version: quote.version + 1,
      note: sample.note,
      previousTotal: quoteTotal(quote),
      materials: sample.materials ?? [],
      work: reviseLines(quote.work, sample),
      sentAt: new Date().toISOString(),
    },
  });
}

/** The provider takes 10% off the ticked lines of the revised quote. */
function reviseVisitRevision(quote) {
  const revision = quote.visitRevision;
  const discount = discountLines(revision.work, revision.changes?.lineIds);
  return updateMockQuote(quote.id, {
    visitRevision: {
      ...revision,
      status: 'pending',
      version: revision.version + 1,
      note: discount.note,
      work: reviseLines(revision.work, discount),
      sentAt: new Date().toISOString(),
    },
  });
}

/** Providers answer changes after a few seconds (except `neverRevises`). */
export function answerMockChanges() {
  mockQuotes().forEach((quote) => {
    if (
      quote.status === 'changes-requested' &&
      quote.providerId !== quotesJson.neverRevises &&
      since(quote.changes.sentAt) > REVISE_AFTER_MS
    ) {
      reviseMockQuote(quote.id);
      return;
    }
    const revision = quote.visitRevision;
    if (
      revision?.status === 'changes-requested' &&
      since(revision.changes.sentAt) > REVISE_AFTER_MS
    ) {
      reviseVisitRevision(quote);
      return;
    }
    const visit = visitOf(quote);
    if (
      visit?.status === 'booked' &&
      !revision &&
      !quote.keptAt &&
      since(visit.bookedAt) > AFTER_VISIT_MS
    ) {
      answerVisit(quote);
    }
  });
}

/** Where the quote is up to: what the quote and booking screens show next. */
function stageOf(quote, payment, visit) {
  if (quote.status === 'rejected') return 'rejected';
  if (quote.visitRevision?.status === 'rejected') return 'closed';
  if (quote.status !== 'accepted') return 'quote';
  if (!payment || payment.status === 'awaiting-confirmation') return 'payment';
  if (payment.status === 'refunded') return 'refunded';
  if (!visit || visit.status === 'declined') return visit ? 'refunded' : 'book-visit';
  const revision = quote.visitRevision;
  if (revision && revision.status !== 'accepted') return 'revised';
  if (revision && !payment.topUp && sumOf(revision.work) > revision.previousTotal) return 'top-up';
  if (revision || quote.keptAt) return 'work';
  return 'visit';
}

/** Mock only: the work can start (quote kept after the visit, or revised and topped up). */
export function mockQuoteReadyForWork(quoteId) {
  const quote = findMockQuote(quoteId);
  return stageOf(quote, findMockPayment(quoteId), visitOf(quote)) === 'work';
}

function toRevision(quote, visit) {
  const revision = quote.visitRevision;
  if (!revision) return null;
  const total = sumOf(revision.work);
  return {
    status: revision.status,
    version: revision.version,
    note: revision.note,
    visitedAt: visit?.visitAt ?? null,
    materials: revision.materials,
    work: revision.work,
    total,
    previousTotal: revision.previousTotal,
    topUp: Math.max(total - revision.previousTotal, 0),
    changesSentAt: revision.changes?.sentAt ?? null,
    rejectedAt: revision.rejectedAt ?? null,
  };
}

/** Stored quote → the API shape (see quoteService). */
export function toQuote(quote) {
  const project = withLabels(findMockProject(quote.projectId));
  const provider = findMockProvider(quote.providerId);
  const { id, name, shortName, image, verified, type, trade, rating, jobs } = provider;
  const ready = quote.status !== 'requested';
  const payment = findMockPayment(quote.id);
  const visit = visitOf(quote);
  return {
    id: quote.id,
    status: quote.status,
    version: quote.version,
    bookingId: bookingIdOf(quote),
    service: quote.service,
    project: {
      id: project.id,
      title: project.title,
      category: project.category,
      area: project.area,
      addressLabel: project.addressLabel,
    },
    provider: { id, name, shortName, image, verified, type, trade, rating, jobs },
    ...(ready && {
      duration: quote.duration,
      visitedAt: visit?.visitAt ?? null,
      workAt: quote.workAt,
      expiresAt: quote.expiresAt,
      materials: quote.materials,
      work: quote.work,
      total: quoteTotal(quote),
      originalTotal: quote.originalTotal ?? quoteTotal(quote),
      previousTotal: quote.previousTotal ?? null,
      changeNote: quote.changeNote ?? null,
      transportFee: quote.work.find((line) => line.id === 'transport').amount,
      changesSentAt: quote.changes?.sentAt ?? null,
      rejection: quote.rejection ?? null,
      paymentStatus: payment?.status ?? null,
      stage: stageOf(quote, payment, visit),
      revision: toRevision(quote, visit),
    }),
  };
}
