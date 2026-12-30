import jobsJson from './jobs.json';
import { minutesAgo, toMockIso, withMockDates } from './mockDates';
import { getMockState, setMockState } from './mockState';
import { mockPaymentList } from './paymentStore';
import { findMockProject } from './projectStore';
import { findMockProvider } from './providerCatalog';
import { answerMockChanges, findMockQuote, mockQuoteReadyForWork, toQuote } from './quoteStore';

/** A quote paid into escrow becomes a job too; customer actions are saved by job id. */
const seeds = withMockDates(jobsJson.jobs);
const savedJobs = () => getMockState().jobs ?? {};
const REPLY_AFTER_MS = 5000;
const DECIDE_AFTER_MS = 15000;

export function saveMockJob(job) {
  setMockState({ jobs: { ...savedJobs(), [job.id]: job } });
  return job;
}

const templateFor = (quoteId) => jobsJson.templates[quoteId] ?? jobsJson.defaultTemplate;

const jobIdFor = (quote) =>
  jobsJson.templates[quote.id]?.id ?? `JB-8${quote.bookingId.replace(/\D/g, '').slice(-4)}`;

const daysBefore = (value, days) => toMockIso(new Date(new Date(value) - days * 86400000));

/** Starts the job once the agreed work is paid for (Chidi's starts straight away). */
export function createMockJob(quoteId) {
  const stored = findMockQuote(quoteId);
  const quote = toQuote(stored);
  const template = templateFor(quoteId);
  const started = Boolean(template.startsOnPayment);
  const arrivedAt = started ? minutesAgo(template.arrivedMinutesAgo) : null;
  return saveMockJob({
    id: jobIdFor(quote),
    service: quote.service,
    providerId: stored.providerId,
    projectId: stored.projectId,
    bookingId: quote.bookingId,
    quoteId,
    quoteVersion: quote.version,
    address: findMockProject(stored.projectId).address,
    requestedAt: daysBefore(quote.visitedAt, 2),
    visitedAt: quote.visitedAt,
    paidAt: toMockIso(new Date()),
    workAt: arrivedAt ?? quote.workAt,
    startedAt: arrivedAt,
    status: started ? 'in-progress' : 'upcoming',
    amount: quote.revision?.total ?? quote.total,
    transportFee: quote.transportFee,
    tasks: template.tasks.map(({ doneMinutesAgo, ...task }) => ({
      ...task,
      doneAt: started && doneMinutesAgo ? minutesAgo(doneMinutesAgo) : null,
    })),
    updates: started
      ? template.updates.map(({ minutesAgo: ago, ...update }) => ({
          ...update,
          at: minutesAgo(ago),
        }))
      : [],
    completion: template.completion,
    callRecording: Boolean(template.callRecording),
    chatQuoteId: quoteId,
  });
}

/** Seeds with the customer's changes, plus the jobs started by payments (newest first). */
function storedJobs() {
  const saved = savedJobs();
  const created = Object.values(saved)
    .filter((job) => !seeds.some((seed) => seed.id === job.id))
    .reverse();
  return [...created, ...seeds.map((seed) => saved[seed.id] ?? seed)];
}

const fill = (text, values) =>
  Object.entries(values).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, value),
    text,
  );

export function providerChange(job, source, { request = '' } = {}) {
  const values = { name: findMockProvider(job.providerId).shortName, request };
  const extra =
    source.extra ?? Math.round((job.amount * source.extraPercent) / 100 / 50000) * 50000; // nearest ₦500 (kobo)
  return {
    id: `CHG-${Date.now().toString().slice(-6)}`,
    status: 'pending',
    title: request || source.title,
    note: fill(source.note, values),
    timeline: fill(source.timeline, values),
    extra,
    sentAt: toMockIso(new Date()),
  };
}

export const demoChangeFor = (job) => templateFor(job.quoteId).demoChange;
export const declineKeepPercent = jobsJson.declineKeepPercent;
export const unfairDeclineReason = jobsJson.unfairDeclineReason;

/** After a declined change, AskMico decides who keeps the held part. */
function decide(job) {
  const fair = job.change.reason !== jobsJson.unfairDeclineReason;
  const kept = Math.round((job.amount * declineKeepPercent) / 100);
  saveMockJob({
    ...job,
    status: 'refunded',
    refunded: fair ? job.amount - kept : job.amount,
    change: { ...job.change, decision: fair ? 'fair' : 'unfair', decidedAt: toMockIso(new Date()) },
  });
}

/** Customer change asks get a price after 5 s; declined changes are decided after 15 s. */
function catchUp() {
  answerMockChanges();
  const jobs = storedJobs();
  mockPaymentList()
    .filter((payment) => payment.status === 'held' && mockQuoteReadyForWork(payment.quoteId))
    .filter((payment) => !jobs.some((job) => job.quoteId === payment.quoteId))
    .forEach((payment) => createMockJob(payment.quoteId));
  jobs
    .filter((job) => job.change?.status === 'asked')
    .filter((job) => Date.now() - new Date(job.change.askedAt) > REPLY_AFTER_MS)
    .forEach((job) =>
      saveMockJob({
        ...job,
        status: 'change-requested',
        change: providerChange(job, jobsJson.changeReply, { request: job.change.request }),
      }),
    );
  jobs
    .filter((job) => job.status === 'stopped' && job.change?.status === 'declined')
    .filter((job) => Date.now() - new Date(job.change.declinedAt) > DECIDE_AFTER_MS)
    .forEach(decide);
}

export function mockJobs() {
  catchUp();
  return storedJobs();
}

export const findMockJob = (id) => mockJobs().find((job) => job.id === id) ?? null;

export const findMockJobForQuote = (quoteId) =>
  mockJobs().find((job) => job.quoteId === quoteId) ?? null;

export const updateMockJob = (id, changes) => saveMockJob({ ...findMockJob(id), ...changes });
