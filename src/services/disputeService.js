import { api, isMocked, mockResponse, mockError, uploadFile } from './api';
import {
  askedViaToApi,
  caseJobSummary,
  disputeFromApi,
  reasonToApi,
  reportFromApi,
} from './adapters/disputes';
import { getJob, PRE_HIRE } from './adapters/jobs';
import customerMock from '@/mocks/customer.json';
import {
  findMockDispute,
  findMockReport,
  mockDisputes,
  mockReportReply,
  newMockDisputeId,
  newMockReportId,
  saveMockDispute,
  saveMockReport,
  updateMockDispute,
} from '@/mocks/disputeStore';
import { findMockJob, mockJobs, updateMockJob } from '@/mocks/jobStore';
import { toMockIso } from '@/mocks/mockDates';
import { findMockProvider } from '@/mocks/providerCatalog';
import { isOpenDispute } from '@/constants/disputeReasons';
import { formatCurrency } from '@/utils/format';

/** Disputes and reports of a provider asking for extra money. */

const USE_MOCKS = isMocked('dispute');
const HOUR = 60 * 60 * 1000;

const allJobs = () => api.get('/jobs', { params: { status: 'all' } }).then(({ data }) => data);
const allCases = () => api.get('/disputes').then(({ data }) => data);
const listedSummary = (jobs, jobId) => caseJobSummary(jobs.find((job) => job.id === jobId));

/** The case's job: from the list, else fetched on its own (else a placeholder). */
async function summaryOf(jobs, jobId) {
  const listed = listedSummary(jobs, jobId);
  if (listed) return listed;
  try {
    const job = await getJob(jobId);
    return caseJobSummary({
      ...job,
      projectId: job.project.id,
      agreedTotalKobo: job.money?.agreedTotalKobo,
      latestQuote: job.quotes.at(-1),
    });
  } catch {
    return {
      id: jobId,
      service: 'Job',
      bookingId: jobId,
      projectId: null,
      amount: 0,
      quote: { id: jobId, version: 1 },
      chatQuoteId: jobId,
      provider: { id: '', name: 'The provider', shortName: 'The provider' },
    };
  }
}
const LIVE_DISPUTABLE = ['ready', 'in_progress', 'awaiting_top_up', 'awaiting_confirmation'];
const isOpenCase = (item) => !item.outcome && item.status !== 'withdrawn';

/** Uploads evidence files (and a voice note) and returns their keys. */
function uploadEvidence(files = [], voiceNote = null) {
  const all = voiceNote
    ? [...files, new File([voiceNote], 'voice-note.webm', { type: voiceNote.type || 'audio/webm' })]
    : files;
  return Promise.all(
    all.map((file) => uploadFile('/disputes/uploads', file).then(({ key }) => key)),
  );
}

function disputableJobs(jobs, cases) {
  return jobs
    .filter((job) => LIVE_DISPUTABLE.includes(job.status) && !PRE_HIRE.includes(job.status))
    .filter(
      (job) =>
        !cases.some((item) => item.jobId === job.id && item.kind === 'dispute' && isOpenCase(item)),
    )
    .map(caseJobSummary);
}

const notFound = (what) =>
  mockError(`We couldn’t find this ${what}.`, { status: 404, data: { code: 'NOT_FOUND' } });

// Jobs that can still be disputed: there is a booking or payment and no decision yet.
const OPEN_JOB_STATUSES = [
  'upcoming',
  'in-progress',
  'change-requested',
  'top-up-due',
  'awaiting-confirmation',
  'stopped',
];

const fileOf = (file) => ({
  name: file.name,
  kind: file.type.split('/')[0] === 'video' ? 'video' : 'image',
});

function jobSummary(job) {
  const { id, name, shortName } = findMockProvider(job.providerId);
  return {
    id: job.id,
    service: job.service,
    bookingId: job.bookingId,
    projectId: job.projectId ?? null,
    amount: job.amount,
    quote: { id: job.quoteId, version: job.quoteVersion ?? 1 },
    chatQuoteId: job.chatQuoteId ?? null,
    provider: { id, name, shortName },
  };
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** "Case updates", newest first. */
function updatesOf(dispute, provider) {
  const later = (at, minutes) => toMockIso(new Date(new Date(at).getTime() + minutes * 60000));
  const updates = [
    {
      id: 'raised',
      by: 'you',
      title: 'You raised this dispute',
      text: [
        `Reason: ${dispute.reason.toLowerCase()}`,
        dispute.files.length > 0 && `${plural(dispute.files.length, 'file')} attached`,
      ]
        .filter(Boolean)
        .join(' · '),
      at: dispute.openedAt,
    },
    {
      id: 'notified',
      by: 'support',
      title: 'AskMico support',
      text: `We’ve notified ${provider.name}. We’ll review as soon as they respond or the 24 hours run out.`,
      at: later(dispute.openedAt, 3),
    },
    ...(dispute.evidence ?? []).map((item, index) => ({
      id: `evidence-${index}`,
      by: 'you',
      title: 'You added more evidence',
      text: `${plural(item.files.length, 'file')}: ${item.files.map((file) => file.name).join(', ')}`,
      at: item.at,
    })),
    dispute.providerResponse && {
      id: 'response',
      by: 'provider',
      title: provider.name,
      text: dispute.providerResponse,
      at: dispute.providerRespondedAt,
    },
    dispute.withdrawnAt && {
      id: 'withdrawn',
      by: 'you',
      title: 'You withdrew this dispute',
      text: 'The case is closed. Escrow carries on as normal.',
      at: dispute.withdrawnAt,
    },
    dispute.decision && {
      id: 'decision',
      by: 'support',
      title: 'AskMico decision',
      text: dispute.decision,
      at: dispute.resolvedAt,
    },
  ];
  return updates.filter(Boolean).sort((a, b) => b.at.localeCompare(a.at));
}

function toDispute(dispute) {
  const job = findMockJob(dispute.jobId);
  const summary = jobSummary(job);
  const respondBy = new Date(new Date(dispute.openedAt).getTime() + 24 * HOUR);
  return {
    ...dispute,
    open: isOpenDispute(dispute),
    respondBy: toMockIso(respondBy),
    hoursLeft: Math.max(0, Math.ceil((respondBy - Date.now()) / HOUR)),
    updates: updatesOf(dispute, summary.provider),
    job: summary,
  };
}

const hasOpenDispute = (job) => {
  const dispute = job.disputeId && findMockDispute(job.disputeId);
  return Boolean(dispute && isOpenDispute(dispute));
};

const disputable = (job) => OPEN_JOB_STATUSES.includes(job.status) && !hasOpenDispute(job);

/** Every dispute, newest first. */
export async function getDisputes() {
  if (USE_MOCKS) return mockResponse(mockDisputes().map(toDispute));

  const [cases, jobs] = await Promise.all([allCases(), allJobs()]);
  const disputes = cases.filter((item) => item.kind === 'dispute');
  return Promise.all(
    disputes.map(async (item) => disputeFromApi(item, await summaryOf(jobs, item.jobId))),
  );
}

/** One case with its updates. */
export async function getDispute({ id }) {
  if (USE_MOCKS) {
    const dispute = findMockDispute(id);
    return dispute ? mockResponse(toDispute(dispute)) : notFound('dispute');
  }

  const [{ data }, jobs] = await Promise.all([api.get(`/disputes/${id}`), allJobs()]);
  return disputeFromApi(data, await summaryOf(jobs, data.jobId));
}

/** Jobs that can be disputed: [{ id, service, bookingId, amount, provider }]. */
export async function getDisputeOptions() {
  if (USE_MOCKS) return mockResponse(mockJobs().filter(disputable).map(jobSummary));

  const [jobs, cases] = await Promise.all([allJobs(), allCases()]);
  return disputableJobs(jobs, cases);
}

/** Disputes tab: the project's disputes and the jobs on it that can still be disputed. */
export async function getProjectDisputes({ projectId }) {
  if (USE_MOCKS) {
    const jobs = mockJobs().filter((job) => job.projectId === projectId);
    const ids = jobs.map((job) => job.id);
    return mockResponse({
      disputes: mockDisputes()
        .filter((dispute) => ids.includes(dispute.jobId))
        .map(toDispute),
      jobs: jobs.filter(disputable).map(jobSummary),
    });
  }

  const [jobs, cases] = await Promise.all([
    api.get('/jobs', { params: { status: 'all', projectId } }).then(({ data }) => data),
    allCases(),
  ]);
  const ids = jobs.map((job) => job.id);
  return {
    disputes: await Promise.all(
      cases
        .filter((item) => item.kind === 'dispute' && ids.includes(item.jobId))
        .map(async (item) => disputeFromApi(item, await summaryOf(jobs, item.jobId))),
    ),
    jobs: disputableJobs(jobs, cases),
  };
}

/** Raise a dispute on a job. `files` = [File], `voiceNote` = Blob or null. */
export async function raiseDispute({ jobId, reason, description, files = [], voiceNote = null }) {
  if (USE_MOCKS) {
    const job = findMockJob(jobId);
    if (!job || !OPEN_JOB_STATUSES.includes(job.status)) {
      return mockError('This job can’t be disputed.', { status: 409 });
    }
    if (hasOpenDispute(job)) {
      return mockError('This job already has an open dispute.', {
        status: 409,
        data: { code: 'ALREADY_DISPUTED', disputeId: job.disputeId },
      });
    }
    const dispute = saveMockDispute({
      id: newMockDisputeId(),
      jobId,
      reason,
      description,
      files: files.map(fileOf),
      hasVoiceNote: Boolean(voiceNote),
      openedAt: toMockIso(new Date()),
      raisedAt: new Date().toISOString(),
      status: 'awaiting-response',
    });
    updateMockJob(jobId, { disputeId: dispute.id });
    return mockResponse(toDispute(dispute), 900);
  }

  const keys = await uploadEvidence(files, voiceNote);
  const reasonCode = reasonToApi(reason);
  const { data } = await api.post('/disputes', {
    jobId,
    reason: reasonCode,
    description:
      reasonCode === 'other' && reason !== 'Other' ? `${reason}. ${description}` : description,
    files: keys,
  });
  return disputeFromApi(data, await summaryOf(await allJobs(), jobId));
}

/** Add photos, videos or receipts to an open case. */
export async function addEvidence({ id, files }) {
  if (USE_MOCKS) {
    const dispute = findMockDispute(id);
    if (!dispute) return notFound('dispute');
    if (!isOpenDispute(dispute)) return mockError('This case is closed.', { status: 409 });
    const evidence = [
      ...(dispute.evidence ?? []),
      { files: files.map(fileOf), at: toMockIso(new Date()) },
    ];
    return mockResponse(toDispute(updateMockDispute(id, { evidence })), 800);
  }

  const keys = await uploadEvidence(files);
  const { data } = await api.post(`/disputes/${id}/updates`, {
    note: `Added ${keys.length} file${keys.length === 1 ? '' : 's'} as evidence.`,
    files: keys,
  });
  return disputeFromApi(data, await summaryOf(await allJobs(), data.jobId));
}

/** The customer closes the case; escrow carries on as normal. */
export async function withdrawDispute({ id }) {
  if (USE_MOCKS) {
    const dispute = findMockDispute(id);
    if (!dispute) return notFound('dispute');
    if (!isOpenDispute(dispute)) return mockError('This case is closed.', { status: 409 });
    const changes = { status: 'withdrawn', withdrawnAt: toMockIso(new Date()) };
    return mockResponse(toDispute(updateMockDispute(id, changes)), 700);
  }

  // No endpoint to withdraw a case yet.
  return mockError('You can’t withdraw a case here yet. Message AskMico support to close it.', {
    status: 422,
    data: { code: 'NOT_AVAILABLE' },
  });
}

function toReport(report) {
  const job = jobSummary(findMockJob(report.jobId));
  const reply =
    report.status === 'resolved'
      ? Object.entries({
          firstName: customerMock.user.firstName,
          name: job.provider.shortName,
          amount: formatCurrency(report.amount),
        }).reduce((text, [key, value]) => text.replaceAll(`{${key}}`, value), mockReportReply)
      : null;
  return { ...report, reply, job };
}

/** Only AskMico sees it. */
export async function reportExtraMoney({ jobId, who, amount, how, description, files, paid }) {
  if (USE_MOCKS) {
    if (!findMockJob(jobId)) return notFound('job');
    const report = saveMockReport({
      id: newMockReportId(),
      jobId,
      who,
      amount,
      how,
      description,
      files: files.map(fileOf),
      paid,
      status: 'sent',
      sentAt: toMockIso(new Date()),
      sentAtIso: new Date().toISOString(),
    });
    return mockResponse(toReport(report), 900);
  }

  const jobs = await allJobs();
  const job = await summaryOf(jobs, jobId);
  const keys = await uploadEvidence(files);
  const { data } = await api.post('/disputes/reports', {
    jobId,
    askedBy:
      who === 'provider'
        ? (job?.provider.name ?? 'The provider')
        : `Someone working for ${job?.provider.name ?? 'the provider'}`,
    amountKobo: Number(amount),
    askedVia: askedViaToApi(how),
    details: [description, paid === 'yes' ? 'I paid it.' : 'I have not paid it.'].join(' '),
    files: keys,
  });
  return reportFromApi(data, job);
}

/** A report and AskMico's progress on it. */
export async function getReport({ id }) {
  if (USE_MOCKS) {
    const report = findMockReport(id);
    return report ? mockResponse(toReport(report)) : notFound('report');
  }

  const [{ data }, jobs] = await Promise.all([api.get(`/disputes/${id}`), allJobs()]);
  return reportFromApi(data, await summaryOf(jobs, data.jobId));
}
