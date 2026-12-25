import { api, isMocked, mockResponse, mockError, uploadFile } from './api';
import { checkoutPayment } from './paymentService';
import {
  currentChange,
  getJob as fetchJob,
  jobFromApi,
  jobPaymentOf,
  PRE_HIRE,
  projectFromApi,
  toLocalStamp,
} from './adapters/jobs';
import { disputeStatusOf } from './adapters/disputes';
import paymentsMock from '@/mocks/payments.json';
import { findMockDispute } from '@/mocks/disputeStore';
import {
  declineKeepPercent,
  demoChangeFor,
  findMockJob,
  mockJobs,
  providerChange,
  updateMockJob,
} from '@/mocks/jobStore';
import { mockImage } from '@/mocks/mockImages';
import { toMockIso } from '@/mocks/mockDates';
import { mockSilentAudio, mockTextFile } from '@/mocks/mockFiles';
import { getMockState, setMockState } from '@/mocks/mockState';
import { findMockPayment } from '@/mocks/paymentStore';
import { allMockProjects, withLabels } from '@/mocks/projectStore';
import { findMockProvider } from '@/mocks/providerCatalog';
import { mockQuotes } from '@/mocks/quoteStore';
import { ROUTES } from '@/routes/paths';
import { formatCurrency } from '@/utils/format';
import { jobUrl } from '@/utils/jobLinks';

/** Jobs: the work after a quote is paid into escrow. Statuses: src/constants/jobStatus.js. */

const USE_MOCKS = isMocked('job');

/** The "Demo" card (the provider's actions) only works with mock jobs. */
export const JOB_DEMO = USE_MOCKS;

const notFound = () =>
  mockError('We couldn’t find this job.', { status: 404, data: { code: 'NOT_FOUND' } });

const notNow = (message) => mockError(message, { status: 409, data: { code: 'WRONG_STATUS' } });

const OPEN_DISPUTES = ['awaiting-response', 'reviewing'];

function disputeOf(job) {
  const dispute = job.disputeId && findMockDispute(job.disputeId);
  if (!dispute) return null;
  return { id: dispute.id, status: dispute.status, open: OPEN_DISPUTES.includes(dispute.status) };
}

function paymentOf(job) {
  if (job.status === 'completed') return 'released';
  if (job.status === 'refunded') return 'refunded';
  if (job.status === 'stopped') return 'refund-pending';
  if (job.status === 'top-up-due') return 'top-up-due';
  return 'held';
}

function taskStatuses(job) {
  const firstOpen = job.tasks.findIndex((task) => !task.doneAt);
  return job.tasks.map((task, index) => {
    if (task.doneAt) return { ...task, status: 'done' };
    if (index !== firstOpen) return { ...task, status: 'todo' };
    if (job.status === 'in-progress') return { ...task, status: 'now' };
    if (['change-requested', 'top-up-due'].includes(job.status)) {
      return { ...task, status: 'paused' };
    }
    return { ...task, status: 'todo' };
  });
}

function changeOf(job) {
  const { change } = job;
  if (!change || change.status === 'asked') return change ?? null;
  const newTotal = job.amount + (change.status === 'topped-up' ? 0 : change.extra);
  const base = newTotal - change.extra;
  const percentKept = declineKeepPercent;
  return {
    ...change,
    agreedTotal: base,
    newTotal,
    percent: Math.round((change.extra / base) * 100),
    checked: change.extra / base > 0.1,
    refund: {
      back: Math.round((base * (100 - percentKept)) / 100),
      kept: Math.round((base * percentKept) / 100),
      percentBack: 100 - percentKept,
      percentKept,
    },
  };
}

// Mock photos from site: the provider's category picture stands in for the real upload.
const sitePhoto = (provider) => mockImage(`categories/${provider.category}.jpg`);

const fileName = (prefix, id, extension) => `${prefix}-${id.replace(/-/g, '')}.${extension}`;

/** Photos from updates and completion, then receipts, the quote, the call and the chat. */
function documentsOf(job, provider) {
  const photo = (caption, at, index) => ({
    id: `photo-${index}`,
    type: 'photo',
    name: caption,
    by: provider.shortName,
    at,
    url: sitePhoto(provider),
  });
  const updatePhotos = job.updates.flatMap((update) =>
    update.photos.map((caption) => ({ caption, at: update.at })),
  );
  const donePhotos = job.doneAt
    ? job.completion.photos.map((caption) => ({ caption, at: job.doneAt }))
    : [];
  const photos = [...updatePhotos, ...donePhotos].map(({ caption, at }, index) =>
    photo(caption, at, index),
  );
  const quoteName = fileName('quote', job.quoteId, 'pdf').replace(
    '.pdf',
    job.quoteVersion > 1 ? '-revised.pdf' : '.pdf',
  );
  const files = [
    {
      id: 'receipt',
      type: 'receipt',
      name: fileName('escrow-receipt', job.bookingId, 'pdf'),
      size: '124 KB',
      by: 'AskMico',
      at: job.paidAt,
    },
    {
      id: 'quote',
      type: 'quote',
      name: quoteName,
      size: '88 KB',
      by: provider.name,
      at: job.visitedAt,
    },
    job.callRecording && {
      id: 'call',
      type: 'call',
      name: `call-recording-${job.visitedAt.slice(11, 16).replace(':', '')}.m4a`,
      size: '3.2 MB',
      by: 'AskMico',
      at: job.visitedAt,
      seconds: 3,
    },
    job.chatQuoteId && {
      id: 'chat',
      type: 'message',
      name: fileName('chat', job.chatQuoteId, 'pdf'),
      size: '46 KB',
      by: 'AskMico',
      at: job.paidAt,
    },
    job.confirmedAt && {
      id: 'release',
      type: 'receipt',
      name: fileName('escrow-release', job.bookingId, 'pdf'),
      size: '96 KB',
      by: 'AskMico',
      at: job.confirmedAt,
    },
  ].filter(Boolean);
  return [...photos, ...files];
}

const minutesBetween = (from, to) => Math.round((new Date(to) - new Date(from)) / 60000);

/** Stored job → the API shape (see the top of this file). */
function toJob(job) {
  const provider = findMockProvider(job.providerId);
  const { id, name, shortName, image, verified, type, trade, category, rating, kind } = provider;
  const address = withLabels({ address: job.address });
  return {
    ...job,
    quote: { id: job.quoteId, version: job.quoteVersion },
    provider: { id, name, shortName, image, verified, type, trade, category, rating, kind },
    assignee: job.assignee ? `${job.assignee} from ${name}` : name,
    address: address.addressLabel,
    location: address.addressLabel.split(', ').slice(0, 2).join(', '),
    area: address.area,
    payment: paymentOf(job),
    refunded: job.refunded ?? null,
    tasks: taskStatuses(job),
    updates: job.updates.map((update) => ({
      ...update,
      photos: update.photos.map((caption) => ({ caption, url: sitePhoto(provider) })),
    })),
    completion: job.doneAt
      ? {
          note: job.completion.note,
          photos: job.completion.photos.map((caption) => ({
            caption,
            url: sitePhoto(provider),
          })),
          minutesOnSite: minutesBetween(job.startedAt, job.doneAt),
        }
      : null,
    change: changeOf(job),
    review: getMockState().reviews?.[job.id] ?? null,
    dispute: disputeOf(job),
    chatQuoteId: job.chatQuoteId ?? null,
    documents: documentsOf(job, provider),
  };
}

export async function getJob({ id }) {
  if (USE_MOCKS) {
    const job = findMockJob(id);
    return job ? mockResponse(toJob(job), 250) : notFound();
  }

  const job = await fetchJob(id);
  if (PRE_HIRE.includes(job.status)) {
    throw Object.assign(new Error('This job starts once the quote is paid into escrow.'), {
      status: 409,
      data: { code: 'NOT_HIRED', quoteId: job.id },
    });
  }
  return liveJob(job);
}

const OPEN_DISPUTE = ['awaiting-response', 'reviewing'];

/** The job with its review (once completed) and dispute. */
async function liveJob(job) {
  const [reviews, disputes] = await Promise.all([
    job.status === 'completed'
      ? api.get(`/reviews/jobs/${job.id}`).then(({ data }) => data)
      : Promise.resolve(null),
    api.get('/disputes').then(({ data }) => data),
  ]);
  const caseOf = disputes.find((item) => item.jobId === job.id && item.kind === 'dispute');
  const status = caseOf && disputeStatusOf(caseOf);
  const mine = reviews?.mine;
  return jobFromApi(job, {
    review: mine
      ? {
          rating: mine.overall,
          ratings: mine.aspects,
          highlights: (mine.tags ?? []).map((tag) => HIGHLIGHT_LABELS[tag] ?? tag),
          text: mine.text ?? '',
          hasVoiceNote: Boolean(mine.voiceNote),
          photos: mine.photos?.length ?? 0,
          postedAt: mine.createdAt,
        }
      : null,
    dispute: caseOf ? { id: caseOf.id, status, open: OPEN_DISPUTE.includes(status) } : null,
  });
}

const HIGHLIGHTS = {
  'On time': 'on_time',
  'Clean work': 'clean_and_tidy',
  'Fair price': 'fair_price',
  Polite: 'professional',
  'Explained the problem': 'good_communication',
  'Would hire again': 'would_hire_again',
};
const HIGHLIGHT_LABELS = Object.fromEntries(
  Object.entries(HIGHLIGHTS).map(([label, tag]) => [tag, label]),
);

const projectRow = (project) => {
  const quote = mockQuotes().find(
    (item) => item.projectId === project.id && item.status === 'accepted',
  );
  const payment = quote && findMockPayment(quote.id);
  return {
    id: project.id,
    kind: 'project',
    title: project.title,
    ref: project.id,
    area: project.area,
    provider: quote ? findMockProvider(quote.providerId).name : null,
    schedule: quote ? { type: 'work', at: quote.workAt } : null,
    payment: quote ? (payment?.status ?? 'due') : 'none',
    status: quote ? 'quote-accepted' : project.status,
    group: null,
    quoteId: quote?.id ?? null,
  };
};

const jobRow = (job) => {
  const dispute = disputeOf(job);
  const status = dispute?.open ? 'disputed' : job.status;
  const done = job.confirmedAt ?? job.doneAt;
  return {
    id: job.id,
    kind: 'job',
    title: job.service,
    ref: job.id,
    area: withLabels({ address: job.address }).area,
    provider: findMockProvider(job.providerId).name,
    providerShortName: findMockProvider(job.providerId).shortName,
    schedule: ['completed', 'refunded'].includes(job.status)
      ? { type: 'completed', at: done }
      : { type: 'work', at: job.workAt },
    payment: paymentOf(job),
    status,
    group: status === 'disputed' ? 'awaiting-confirmation' : null,
    amount: job.amount,
  };
};

// Most urgent first: on site, waiting for the customer, coming up, then the rest.
const ORDER = [
  'in-progress',
  'change-requested',
  'top-up-due',
  'awaiting-confirmation',
  'disputed',
  'upcoming',
  'quote-accepted',
];
const rank = (row) => (ORDER.includes(row.status) ? ORDER.indexOf(row.status) : ORDER.length);

export async function getMyProjects() {
  if (USE_MOCKS) {
    const jobs = mockJobs();
    const withJob = new Set(jobs.map((job) => job.projectId).filter(Boolean));
    const rows = [
      ...jobs.map(jobRow),
      ...allMockProjects()
        .filter((project) => !withJob.has(project.id))
        .map(projectRow),
    ].sort((a, b) => rank(a) - rank(b));
    const onSite = rows.filter((row) => ['in-progress', 'change-requested'].includes(row.status));
    const upcoming = rows
      .filter((row) => row.status === 'upcoming')
      .sort((a, b) => a.schedule.at.localeCompare(b.schedule.at));
    const held = rows.filter(
      (row) => row.kind === 'job' && ['held', 'top-up-due'].includes(row.payment),
    );
    const stats = {
      inProgress: {
        count: rows.filter((row) =>
          ['in-progress', 'change-requested', 'top-up-due'].includes(row.status),
        ).length,
        onSite: onSite[0]?.providerShortName ?? null,
      },
      upcoming: { count: upcoming.length, next: upcoming[0]?.schedule.at ?? null },
      awaiting: { count: rows.filter((row) => row.status === 'awaiting-confirmation').length },
      escrow: { amount: held.reduce((total, row) => total + row.amount, 0), jobs: held.length },
    };
    return mockResponse({ stats, rows }, 300);
  }

  const [{ data: projects }, { data: jobs }, { data: disputes }] = await Promise.all([
    api.get('/projects', { params: { tab: 'all' } }),
    api.get('/jobs', { params: { status: 'all' } }),
    api.get('/disputes'),
  ]);
  const hired = jobs.filter((job) => !PRE_HIRE.includes(job.status) && job.status !== 'cancelled');
  const openCase = (jobId) =>
    disputes.some(
      (item) =>
        item.jobId === jobId &&
        item.kind === 'dispute' &&
        OPEN_DISPUTE.includes(disputeStatusOf(item)),
    );
  const LIST_STATUS = {
    ready: 'upcoming',
    in_progress: 'in-progress',
    awaiting_top_up: 'top-up-due',
    awaiting_confirmation: 'awaiting-confirmation',
    completed: 'completed',
  };
  const jobRows = hired.map((job) => {
    const status = openCase(job.id) ? 'disputed' : (LIST_STATUS[job.status] ?? 'in-progress');
    const project = projects.find((item) => item.id === job.projectId);
    return {
      id: job.id,
      kind: 'job',
      title: job.service?.name ?? job.title,
      ref: job.id,
      area: project?.location?.area ?? '',
      provider: job.provider.name,
      providerShortName: job.provider.name.split(' ')[0],
      schedule:
        job.status === 'completed'
          ? { type: 'completed', at: job.updatedAt }
          : { type: 'work', at: toLocalStamp(job.visitStartsAt) ?? job.updatedAt },
      payment: jobPaymentOf(LIST_STATUS[job.status]),
      status,
      group: status === 'disputed' ? 'awaiting-confirmation' : null,
      amount: job.agreedTotalKobo ?? 0,
    };
  });
  const withJob = new Set(hired.map((job) => job.projectId));
  const projectRows = projects
    .filter((project) => !withJob.has(project.id))
    .map((project) => {
      const mine = jobs.filter((job) => job.projectId === project.id);
      const accepted = mine.find((job) => job.status === 'awaiting_payment');
      const row = projectFromApi(project, mine);
      return {
        id: project.id,
        kind: 'project',
        title: project.title,
        ref: project.id,
        area: row.area,
        provider: accepted?.provider.name ?? null,
        schedule: accepted ? { type: 'work', at: row.date ? `${row.date}T09:00` : null } : null,
        payment: accepted ? 'due' : 'none',
        status: accepted ? 'quote-accepted' : row.status,
        group: null,
        quoteId: accepted?.id ?? null,
      };
    });
  const rows = [...jobRows, ...projectRows].sort((a, b) => rank(a) - rank(b));
  const onSite = rows.filter((row) => ['in-progress', 'change-requested'].includes(row.status));
  const upcoming = rows
    .filter((row) => row.status === 'upcoming')
    .sort((a, b) => (a.schedule.at ?? '').localeCompare(b.schedule.at ?? ''));
  const held = rows.filter(
    (row) => row.kind === 'job' && ['held', 'top-up-due'].includes(row.payment),
  );
  return {
    stats: {
      inProgress: {
        count: rows.filter((row) =>
          ['in-progress', 'change-requested', 'top-up-due'].includes(row.status),
        ).length,
        onSite: onSite[0]?.providerShortName ?? null,
      },
      upcoming: { count: upcoming.length, next: upcoming[0]?.schedule.at ?? null },
      awaiting: { count: rows.filter((row) => row.status === 'awaiting-confirmation').length },
      escrow: { amount: held.reduce((total, row) => total + row.amount, 0), jobs: held.length },
    },
    rows,
  };
}

/** Mock only: checks the job is in one of `statuses` before changing it. */
function mockUpdate(id, statuses, changes) {
  const job = findMockJob(id);
  if (!job) return notFound();
  if (!statuses.includes(job.status)) return notNow('This job has moved on. Reload to see it.');
  return mockResponse(
    toJob(updateMockJob(id, typeof changes === 'function' ? changes(job) : changes)),
    700,
  );
}

const now = () => toMockIso(new Date());

/** The customer is happy: escrow is released to the provider. */
export async function confirmCompletion({ id }) {
  if (USE_MOCKS) {
    const job = findMockJob(id);
    if (job && disputeOf(job)?.open) return notNow('This job has an open dispute.');
    return mockUpdate(id, ['awaiting-confirmation'], { status: 'completed', confirmedAt: now() });
  }

  const { data } = await api.post(`/jobs/${id}/confirm`);
  return liveJob(data);
}

/** Mock only: what the provider would do ("start", "done" or "change"). */
export async function simulateProvider({ id, action }) {
  if (!USE_MOCKS) throw new Error('The demo only works with mock jobs.');
  if (action === 'start') {
    return mockUpdate(id, ['upcoming'], { status: 'in-progress', startedAt: now(), workAt: now() });
  }
  if (action === 'change') {
    return mockUpdate(id, ['in-progress'], (job) => ({
      status: 'change-requested',
      change: providerChange(job, demoChangeFor(job)),
    }));
  }
  return mockUpdate(id, ['in-progress'], (job) => ({
    status: 'awaiting-confirmation',
    doneAt: now(),
    tasks: job.tasks.map((task) => ({ ...task, doneAt: task.doneAt ?? now() })),
  }));
}

/** The customer asks for more or different work; the provider answers with a price. */
export async function askForChange({ id, request, voiceNote = null }) {
  if (USE_MOCKS) {
    return mockUpdate(id, ['upcoming', 'in-progress'], {
      change: {
        status: 'asked',
        request,
        hasVoiceNote: Boolean(voiceNote),
        askedAt: new Date().toISOString(),
      },
    });
  }

  // The API takes a written request only; a voice note isn't sent.
  const { data } = await api.post(`/jobs/${id}/changes`, { description: request });
  return liveJob(data);
}

async function changeId(id) {
  const change = currentChange(await fetchJob(id));
  if (!change)
    throw Object.assign(new Error('There’s no change to answer any more.'), { status: 409 });
  return change.id;
}

const DECLINE_REASONS = {
  'The price is too high': 'too_expensive',
  'I don’t think the extra work is needed': 'not_needed',
  'I want to use another provider': 'want_second_opinion',
};

/** The customer says yes; the job waits for the escrow top-up. */
export async function approveChange({ id }) {
  if (USE_MOCKS) {
    return mockUpdate(id, ['change-requested'], (job) => ({
      status: 'top-up-due',
      change: { ...job.change, status: 'approved' },
    }));
  }

  const { data } = await api.post(`/jobs/${id}/changes/${await changeId(id)}/approve`);
  return liveJob(data);
}

/** The customer says no (a reason is required); the job stops. */
export async function declineChange({ id, reason }) {
  if (USE_MOCKS) {
    if (!reason) return mockError('Choose a reason.', { status: 422, data: { code: 'REASON' } });
    return mockUpdate(id, ['change-requested'], (job) => ({
      status: 'stopped',
      change: { ...job.change, status: 'declined', reason, declinedAt: new Date().toISOString() },
    }));
  }

  const { data } = await api.post(`/jobs/${id}/changes/${await changeId(id)}/decline`, {
    reason: DECLINE_REASONS[reason] ?? 'other',
    note: DECLINE_REASONS[reason] ? null : reason,
  });
  return liveJob(data);
}

/** What the top-up checkout needs besides the job: { walletBalance }. */
export async function getTopUp({ id }) {
  if (USE_MOCKS) {
    if (!findMockJob(id)) return notFound();
    return mockResponse({ walletBalance: paymentsMock.walletBalance });
  }

  // No wallet on the API yet.
  return { walletBalance: 0, jobId: id };
}

/** TODO(payments): needs the payment partner’s checkout, like startCheckout. */
export async function topUpEscrow({ id, method }) {
  if (USE_MOCKS) {
    const job = findMockJob(id);
    if (method === 'wallet' && job && paymentsMock.walletBalance < job.change.extra) {
      return mockError(
        `Your wallet has ${formatCurrency(paymentsMock.walletBalance)}, which is less than ${formatCurrency(job.change.extra)}. Choose another way to pay.`,
        { status: 422, data: { code: 'INSUFFICIENT_BALANCE' } },
      );
    }
    return mockUpdate(id, ['top-up-due'], (current) => {
      const tasks = [...current.tasks];
      tasks.splice(tasks.length - 1, 0, { id: current.change.id, label: current.change.title });
      return {
        status: 'in-progress',
        amount: current.amount + current.change.extra,
        tasks,
        change: { ...current.change, status: 'topped-up', paidWith: paymentsMock.savedCard },
      };
    });
  }

  return liveTopUp(id, method);
}

// Top-ups are paid on Payaza's checkout, like deposits; the customer comes back to /payments/:id.
async function liveTopUp(id, method) {
  if (method === 'wallet') {
    throw Object.assign(new Error('The AskMico wallet isn’t available yet.'), {
      status: 422,
      data: { code: 'CHECKOUT_UNAVAILABLE' },
    });
  }
  const { data: payments } = await api.get('/payments');
  const due = payments.findLast(
    (payment) =>
      payment.jobId === id &&
      payment.purpose === 'top_up' &&
      ['pending', 'underpaid', 'failed'].includes(payment.status),
  );
  if (!due) throw Object.assign(new Error('There’s no top-up to pay.'), { status: 409 });
  return checkoutPayment(due.id, {
    done: jobUrl(id),
    retry: jobUrl(id, ROUTES.jobTopUp),
  });
}

/** Rating (1–5 overall and per area), highlights, text, voice note and photos. */
export async function submitReview({
  id,
  rating,
  ratings,
  highlights,
  text,
  voiceNote,
  voiceSeconds,
  photos,
}) {
  if (USE_MOCKS) {
    const job = findMockJob(id);
    if (!job) return notFound();
    if (job.status !== 'completed') return notNow('You can review a job once it’s completed.');
    const review = {
      rating,
      ratings,
      highlights,
      text,
      hasVoiceNote: Boolean(voiceNote),
      photos: photos.length,
      postedAt: now(),
    };
    setMockState({ reviews: { ...getMockState().reviews, [id]: review } });
    return mockResponse(review, 700);
  }

  const upload = (file) => uploadFile('/reviews/uploads', file).then(({ key }) => key);
  const [photoKeys, voiceKey] = await Promise.all([
    Promise.all(photos.map(upload)),
    voiceNote
      ? upload(
          new File([voiceNote], 'review-voice-note.webm', { type: voiceNote.type || 'audio/webm' }),
        )
      : null,
  ]);
  const { data } = await api.post('/reviews', {
    jobId: id,
    overall: rating,
    aspects: ratings,
    tags: highlights.map((label) => HIGHLIGHTS[label]).filter(Boolean),
    text: text || null,
    photos: photoKeys,
    voiceNote: voiceKey
      ? { key: voiceKey, seconds: Math.max(1, Math.round(voiceSeconds ?? 1)) }
      : null,
  });
  return {
    rating: data.overall,
    ratings: data.aspects,
    highlights,
    text: data.text ?? '',
    hasVoiceNote: Boolean(data.voiceNote),
    photos: data.photos.length,
    postedAt: data.createdAt,
  };
}

/** A link to download (or play) one document. Mock mode makes a small sample file. */
export async function getDocumentUrl({ id, documentId }) {
  if (USE_MOCKS) {
    const document =
      findMockJob(id) && toJob(findMockJob(id)).documents.find((doc) => doc.id === documentId);
    if (!document) return notFound();
    const url =
      document.type === 'call'
        ? mockSilentAudio(document.seconds)
        : mockTextFile(`${document.name}\n\nSample file: real documents come from the API.`);
    return mockResponse({ url }, 200);
  }

  const job = await fetchJob(id);
  const file = job.files.find((item) => item.id === documentId);
  if (!file) throw Object.assign(new Error('We couldn’t find this document.'), { status: 404 });
  return { url: file.url };
}
