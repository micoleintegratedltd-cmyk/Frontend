import { api } from '../api';
import projectsMock from '@/mocks/projects.json';
import searchMock from '@/mocks/search.json';
import { agoText, coordsFromApi, providerFromApi } from './shared';
import { formatCurrency } from '@/utils/format';

/** One API job per provider on a project; a quote’s and a booking’s id are its id. */

const pad = (value) => String(value).padStart(2, '0');

export function toLocalStamp(iso) {
  if (!iso) return null;
  const date = new Date(iso);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** A one-hour visit window from a local start time. */
export const visitWindow = (stamp) => {
  const start = new Date(stamp);
  return {
    startsAt: start.toISOString(),
    endsAt: new Date(start.getTime() + 3600000).toISOString(),
  };
};

const BUDGETS = {
  open: 'quote',
  under_20k: 'under-20k',
  from_20k_to_50k: '20k-50k',
  from_50k_to_100k: '50k-100k',
  above_100k: 'over-100k',
};
export const budgetFromApi = (budget) => BUDGETS[budget] ?? 'quote';
export const budgetToApi = (budget) =>
  Object.keys(BUDGETS).find((key) => BUDGETS[key] === budget) ?? 'open';
export const timeFromApi = (slot) => (slot === 'flexible' ? 'any' : (slot ?? ''));
export const timeToApi = (time) => (time === 'any' || !time ? 'flexible' : time);
const SLOT_HOURS = { morning: '09:00', afternoon: '13:00', evening: '17:00', any: '10:00' };
export const slotOf = (stamp) => {
  const hour = Number(stamp.split('T')[1]?.slice(0, 2));
  if (hour < 12) return 'morning';
  return hour < 16 ? 'afternoon' : 'evening';
};
export const slotStart = (day, slot) => (day ? `${day}T${SLOT_HOURS[slot] ?? '10:00'}` : null);

const timeShort = (time) =>
  projectsMock.options.times.find((item) => item.value === time)?.short ?? '';
const noun = (category, trade) =>
  searchMock.categories.find((item) => item.id === category)?.noun ??
  `${(trade ?? 'service').toLowerCase()} providers`;

/** API quote status (latest version) → the app's quote status. */
export function quoteStatusOf(latest, jobStatus) {
  if (!latest) return jobStatus === 'cancelled' ? 'rejected' : 'requested';
  if (latest.status === 'accepted') return 'accepted';
  if (latest.status === 'rejected') return 'rejected';
  if (latest.status === 'changes_requested') return 'changes-requested';
  return latest.version > 1 ? 'revised' : 'received';
}

/** "Workmanship lowered." from the changes since the last version. */
function changeNoteOf(quote) {
  if (!quote?.changesFromPrevious?.length) return null;
  const words = quote.changesFromPrevious.map((change) => {
    if (change.beforeKobo == null) return `${change.label} added`;
    return `${change.label} ${change.afterKobo < change.beforeKobo ? 'lowered' : 'raised'}`;
  });
  const text = new Intl.ListFormat('en-GB').format(words);
  return `${text.charAt(0).toUpperCase()}${text.slice(1).toLowerCase()}.`;
}

const days = (count) => (count ? `${count} day${count === 1 ? '' : 's'}` : null);

const providerOf = (provider) => {
  const mapped = providerFromApi(provider);
  return {
    id: mapped.id,
    name: mapped.name,
    shortName: mapped.shortName,
    image: mapped.image,
    verified: mapped.verified,
    type: mapped.type,
    trade: mapped.trade,
    rating: mapped.rating,
    jobs: mapped.jobs,
    noun: noun(mapped.category, mapped.trade),
  };
};

/** Payment state for the quote and booking screens. */
function paymentStatusOf(job) {
  if (job.money?.escrowKobo > 0) return 'held';
  if (job.money?.payment?.status === 'underpaid') return 'underpaid';
  return null;
}

const REJECTIONS = {
  too_expensive: 'price',
  found_someone_else: 'other-provider',
  changed_my_mind: 'not-needed',
};

const WORK_STATUSES = ['ready', 'in_progress', 'awaiting_confirmation', 'completed'];
const REVISION_STATUS = {
  sent: 'pending',
  changes_requested: 'changes-requested',
  accepted: 'accepted',
  rejected: 'rejected',
};

const workOf = (quote) =>
  quote.charges.map((charge) => ({
    id: charge.kind,
    label: charge.label,
    amount: charge.amountKobo,
    ...(charge.kind === 'workmanship' &&
      quote.durationDays && { detail: days(quote.durationDays) }),
  }));
const materialsOf = (quote) =>
  quote.materials.map((material, index) => ({
    id: `material-${index}`,
    label: material.name,
    detail: material.unit ?? '',
    qty: material.quantity,
  }));

/** Where the job is up to, in the app's quote stages (see quoteService). */
function stageOf(job, initial, revised) {
  if (job.status === 'cancelled') {
    if (revised?.status === 'rejected') return 'closed';
    if (initial?.status === 'rejected') return 'rejected';
    return job.money?.escrowKobo > 0 || job.cancelled?.reason === 'visit_declined'
      ? 'refunded'
      : 'rejected';
  }
  if (WORK_STATUSES.includes(job.status)) return 'work';
  if (job.status === 'awaiting_top_up') return 'top-up';
  if (revised && revised.status !== 'accepted') return 'revised';
  if (job.status === 'awaiting_payment') return 'payment';
  if (job.status === 'scheduling') return job.visit?.proposals?.length ? 'visit' : 'book-visit';
  if (['visit_booked', 'visited'].includes(job.status)) return 'visit';
  return 'quote';
}

/** The revised quote sent after the site visit, or null. */
function revisionOf(job, revised, accepted) {
  if (!revised) return null;
  const known = new Set((accepted?.materials ?? []).map((material) => material.name));
  const previousTotal = accepted?.totalKobo ?? revised.totalKobo;
  return {
    status: REVISION_STATUS[revised.status] ?? 'pending',
    version: revised.version,
    note: revised.note ?? changeNoteOf(revised) ?? '',
    visitedAt: toLocalStamp(job.visit?.checkedInAt ?? job.visit?.startsAt),
    materials: materialsOf(revised).filter((material) => !known.has(material.label)),
    work: workOf(revised),
    total: revised.totalKobo,
    previousTotal,
    topUp: Math.max(revised.totalKobo - previousTotal, 0),
    changesSentAt: revised.status === 'changes_requested' ? revised.respondedAt : null,
    rejectedAt: revised.status === 'rejected' ? revised.respondedAt : null,
  };
}

/** Full API job → the app's quote. */
export function quoteFromJob(job) {
  const initials = job.quotes.filter((quote) => quote.kind !== 'revised');
  const latest = initials.at(-1);
  const previous = initials.at(-2);
  const revised = job.quotes.findLast((quote) => quote.kind === 'revised');
  const status = quoteStatusOf(latest, job.status);
  const base = {
    id: job.id,
    apiQuoteId: latest?.id ?? null,
    status,
    version: latest?.version ?? 1,
    bookingId: job.id,
    service: job.service?.name ?? job.title,
    project: {
      id: job.project.id,
      title: job.title,
      category: job.category.slug,
      area: job.project.location?.area ?? job.project.address?.area ?? '',
      addressLabel: job.project.address?.line ?? job.project.location?.area ?? '',
    },
    provider: providerOf(job.provider),
  };
  if (!latest) return base;
  const rejected = latest.status === 'rejected';
  return {
    ...base,
    duration: days(latest.durationDays),
    visitedAt: toLocalStamp(job.visit?.checkedInAt ?? job.visit?.startsAt),
    workAt: job.project.preferredDate ? `${job.project.preferredDate}T09:00` : null,
    expiresAt: latest.validUntil ? `${latest.validUntil}T23:59` : null,
    materials: materialsOf(latest),
    work: workOf(latest),
    total: latest.totalKobo,
    originalTotal: job.quotes[0].totalKobo,
    previousTotal: previous ? previous.totalKobo : null,
    changeNote: changeNoteOf(latest),
    transportFee: latest.transportKobo ?? 0,
    changesSentAt:
      latest.status === 'changes_requested' ? latest.respondedAt : (previous?.respondedAt ?? null),
    rejection: rejected
      ? {
          reason: REJECTIONS[latest.response?.rejectReason] ?? 'other',
          note: latest.response?.note ?? '',
          rejectedAt: latest.respondedAt,
        }
      : null,
    paymentStatus: paymentStatusOf(job),
    approach: latest.approach,
    warrantyMonths: latest.warrantyMonths,
    stage: stageOf(job, latest, revised),
    revision: revisionOf(
      job,
      revised,
      initials.findLast((quote) => quote.status === 'accepted'),
    ),
  };
}

/** Job list item → a quote row. */
export function quoteFromListItem(item) {
  const latest = item.latestQuote;
  return {
    id: item.id,
    status: quoteStatusOf(latest, item.status),
    version: latest?.version ?? 1,
    bookingId: item.id,
    service: item.service?.name ?? item.title,
    project: { id: item.projectId, title: item.title, category: item.category.slug, area: '' },
    provider: providerOf(item.provider),
    total: latest?.totalKobo ?? null,
    expiresAt: latest?.validUntil ? `${latest.validUntil}T23:59` : null,
    duration: days(latest?.durationDays),
  };
}

/** Full API job → the app's booking. */
export function bookingFromJob(job) {
  const proposals = job.visit?.proposals ?? [];
  const accepted = proposals.findLast((proposal) => proposal.status === 'accepted');
  const pending = proposals.findLast((proposal) => proposal.status === 'pending');
  const declined = job.status === 'cancelled' && job.cancelled?.reason === 'visit_declined';
  let status = 'requested';
  if (declined) status = 'declined';
  else if (job.visit?.startsAt || accepted) status = 'booked';
  else if (pending?.proposedBy === 'provider') status = 'new-time';

  const mine = proposals.findLast((proposal) => proposal.proposedBy === 'customer');
  const quote = quoteFromJob(job);
  return {
    id: job.id,
    status,
    visitAt:
      toLocalStamp(job.visit?.startsAt ?? mine?.startsAt ?? pending?.startsAt) ??
      slotStart(job.project.preferredDate, timeFromApi(job.project.timeSlot)),
    suggestedAt: status === 'new-time' ? toLocalStamp(pending.startsAt) : null,
    note: status === 'new-time' ? (pending.note ?? null) : null,
    acceptedBy: accepted ? (accepted.proposedBy === 'customer' ? 'provider' : 'customer') : null,
    quote: {
      id: job.id,
      stage: quote.stage ?? 'visit',
      escrow: job.money?.escrowKobo || quote.total || 0,
      transportFee: quote.transportFee ?? 0,
      revisionStatus: quote.revision?.status ?? null,
    },
    project: {
      id: job.project.id,
      title: job.title,
      category: job.category.slug,
      addressLabel: job.project.address?.line ?? job.project.location?.area ?? '',
      area: job.project.location?.area ?? '',
      requestedFrom: null,
    },
    provider: providerOf(job.provider),
    pendingProposalId: pending?.proposedBy === 'provider' ? pending.id : null,
  };
}

export const getJob = (id) => api.get(`/jobs/${id}`).then(({ data }) => data);
export const getJobsOf = (projectId) =>
  api.get('/jobs', { params: { status: 'all', projectId } }).then(({ data }) => data);

const WORKING = [
  'ready',
  'in_progress',
  'awaiting_confirmation',
  'awaiting_top_up',
  'awaiting_payment',
];

/** API project (+ its job list) → the app's project status. */
export function projectStatusOf(project, jobs = []) {
  if (project.status === 'cancelled') return 'closed';
  if (project.status === 'completed' || jobs.some((job) => job.status === 'completed'))
    return 'completed';
  if (jobs.some((job) => WORKING.includes(job.status))) return 'in-progress';
  if (jobs.some((job) => ['visit_booked', 'visited', 'revised_quoted'].includes(job.status)))
    return 'booked';
  if (
    jobs.some(
      (job) => job.latestQuote && ['sent', 'changes_requested'].includes(job.latestQuote.status),
    )
  ) {
    return 'quote-pending';
  }
  const accepted = (project.requests ?? []).some((request) => request.status === 'accepted');
  if (accepted || jobs.length) return 'providers-interested';
  return project.kind === 'direct' ? 'quote-pending' : 'finding-providers';
}

function attachmentCounts(attachments = []) {
  const count = (kinds) => attachments.filter((item) => kinds.includes(item.kind)).length;
  return {
    photos: count(['photo', 'image']),
    videos: count(['video']),
    documents: count(['document']),
    voiceNotes: count(['voice', 'voice_note', 'audio']),
  };
}

/** API project → the app's project (without providers). */
export function projectFromApi(project, jobs = []) {
  const place = project.address ?? project.location ?? {};
  const time = timeFromApi(project.timeSlot);
  const direct = project.kind === 'direct' ? project.requests?.[0]?.provider : null;
  return {
    id: project.id,
    reference: project.reference,
    title: project.title,
    status: projectStatusOf(project, jobs),
    postedAgo: agoText(project.createdAt).toLowerCase(),
    category: project.category.slug,
    categoryLabel: project.category.name,
    description: project.description,
    address: place.line ?? place.area ?? '',
    addressLabel: place.line ? `${place.line}, ${place.area}` : (place.area ?? ''),
    area: place.area ?? '',
    coords: coordsFromApi(place.coordinates),
    date: project.preferredDate,
    time,
    timeLabel: timeShort(time),
    budget: budgetFromApi(project.budget),
    siteAccess: project.siteAccess ?? '',
    attachments: attachmentCounts(project.attachments),
    matchCount: project.requests?.length ?? project.providers?.sent ?? 0,
    quotesSoFar: jobs.filter((job) => job.latestQuote).length,
    requestedFrom: direct?.name ?? null,
    canFindMore: project.canFindMore ?? false,
  };
}

/** The row button: view the booked visit, book it once paid, view the quote, or the profile. */
function rowActionOf(job) {
  if (!job) return { action: 'profile', quoteId: null, bookingId: null };
  const booked = job.visitStartsAt || ['visit_booked', 'visited'].includes(job.status);
  if (booked) return { action: 'booking', quoteId: job.id, bookingId: job.id };
  if (job.status === 'scheduling') return { action: 'book', quoteId: job.id, bookingId: null };
  return { action: job.latestQuote ? 'quote' : 'profile', quoteId: job.id, bookingId: null };
}

/** Interested providers (accepted requests) rows. */
export function interestedProviders(project, jobs) {
  return (project.requests ?? [])
    .filter((request) => request.status === 'accepted')
    .map((request) => {
      const provider = providerFromApi(request.provider);
      const job = jobs.find((item) => item.provider?.id === provider.id);
      const quote = job?.latestQuote;
      return {
        id: provider.id,
        jobId: job?.id ?? null,
        name: provider.name,
        kind: provider.type,
        distanceKm: provider.distanceKm ?? 0,
        quote: quote ? formatCurrency(quote.totalKobo) : 'Quote pending',
        rating: provider.rating,
        jobs: provider.jobs,
        trust: provider.verificationLabel,
        visitAt:
          toLocalStamp(job?.visitStartsAt) ??
          slotStart(project.preferredDate, timeFromApi(project.timeSlot)) ??
          '',
        approach: quote ? 'Quote sent' : 'Quotes before the site visit',
        approachDetail: quote
          ? [
              days(quote.durationDays),
              quote.warrantyMonths && `${quote.warrantyMonths}-month warranty`,
            ]
              .filter(Boolean)
              .join(' · ')
          : 'Visit booked after you pay',
        ...rowActionOf(job),
      };
    });
}

// The exact visit time asked for, kept until the provider accepts and it can be proposed.
const REQUEST_TIMES = 'askmico_request_times';
const requestTimes = () => JSON.parse(localStorage.getItem(REQUEST_TIMES) ?? '{}');
export const rememberRequestTime = (projectId, visitAt) =>
  localStorage.setItem(REQUEST_TIMES, JSON.stringify({ ...requestTimes(), [projectId]: visitAt }));
export const requestTimeOf = (project) =>
  requestTimes()[project.id] ?? slotStart(project.preferredDate, timeFromApi(project.timeSlot));

export const PRE_HIRE = [
  'quoting',
  'scheduling',
  'visit_booked',
  'visited',
  'quoted',
  'awaiting_payment',
  'revised_quoted',
];

const OPEN_CHANGES = ['awaiting_price', 'awaiting_customer', 'awaiting_review', 'awaiting_top_up'];

/** The change being dealt with now (or the last one, once settled). */
export const currentChange = (job) =>
  job.changes.findLast((change) => OPEN_CHANGES.includes(change.status)) ??
  job.changes.findLast((change) => change.status !== 'withdrawn') ??
  null;

const CHANGE_STATUS = {
  awaiting_price: 'asked',
  awaiting_customer: 'pending',
  awaiting_review: 'pending',
  awaiting_top_up: 'approved',
  applied: 'topped-up',
  declined: 'declined',
};

// Share of the agreed price the provider keeps if the customer declines a change (preview).
// The API settles the real split; this is only the preview's assumption.
const DECLINE_KEEP_PERCENT = 20;

function changeFromApi(change) {
  if (!change || !CHANGE_STATUS[change.status]) return null;
  const base = change.previousTotalKobo;
  const extra = change.extraKobo ?? 0;
  const kept =
    change.heldKobo != null ? change.heldKobo : Math.round((base * DECLINE_KEEP_PERCENT) / 100);
  return {
    id: change.id,
    status: CHANGE_STATUS[change.status],
    title: change.description,
    request: change.description,
    note: change.note ?? '',
    askedAt: change.createdAt,
    extra,
    agreedTotal: base,
    newTotal: change.newTotalKobo ?? base + extra,
    percent: base ? Math.round((extra / base) * 100) : 0,
    checked: change.checkedByAskMico,
    refund: {
      back: base - kept,
      kept,
      percentBack: base ? Math.round(((base - kept) / base) * 100) : 0,
      percentKept: base ? Math.round((kept / base) * 100) : 0,
    },
    reason: change.declineReason,
    decision: change.heldOutcome === 'customer' ? 'unfair' : change.heldOutcome ? 'fair' : null,
    initiatedBy: change.initiatedBy,
  };
}

function jobStatusOf(job) {
  const change = currentChange(job);
  switch (job.status) {
    case 'ready':
      return 'upcoming';
    case 'awaiting_top_up':
      return 'top-up-due';
    case 'awaiting_confirmation':
      return 'awaiting-confirmation';
    case 'completed':
      return 'completed';
    case 'cancelled':
      return job.money?.escrowKobo > 0 ? 'stopped' : 'refunded';
    default:
      return change && ['awaiting_customer', 'awaiting_review'].includes(change.status)
        ? 'change-requested'
        : 'in-progress';
  }
}

export function jobPaymentOf(status) {
  if (status === 'completed') return 'released';
  if (status === 'refunded') return 'refunded';
  if (status === 'stopped') return 'refund-pending';
  if (status === 'top-up-due') return 'top-up-due';
  return 'held';
}

const at = (job, type) => job.timeline.find((event) => event.type === type)?.at ?? null;

function taskStatuses(tasks, status) {
  const firstOpen = tasks.findIndex((task) => !task.done);
  return tasks.map((task, index) => {
    const base = { id: task.id, label: task.title, doneAt: task.doneAt };
    if (task.done) return { ...base, status: 'done' };
    if (index !== firstOpen) return { ...base, status: 'todo' };
    if (status === 'in-progress') return { ...base, status: 'now' };
    if (['change-requested', 'top-up-due'].includes(status)) return { ...base, status: 'paused' };
    return { ...base, status: 'todo' };
  });
}

const minutesBetween = (from, to) =>
  from && to ? Math.round((new Date(to) - new Date(from)) / 60000) : null;

const photosOf = (job, purpose, caption) =>
  job.files
    .filter((file) => file.purpose === purpose)
    .map((file) => ({ caption, url: file.url, at: file.createdAt, id: file.id }));

/** Full API job (after payment) → the app's job. `extras` = { review, dispute }. */
export function jobFromApi(job, { review = null, dispute = null } = {}) {
  const status = jobStatusOf(job);
  const provider = providerFromApi(job.provider);
  const place = job.project.address ?? job.project.location ?? {};
  const startedAt = at(job, 'job_started') ?? at(job, 'work_started');
  const doneAt = job.completion?.requestedAt ?? null;
  const updates = (job.updates ?? []).map((update, index) => ({
    id: update.id ?? `u${index}`,
    text: update.note ?? update.text ?? '',
    at: update.createdAt ?? update.at,
    photos: job.files
      .filter((file) => file.updateId && file.updateId === update.id)
      .map((file) => ({ caption: 'Photo from site', url: file.url })),
  }));
  const completionPhotos = photosOf(job, 'completion_photo', 'Finished work');
  const documents = job.files.map((file, index) => ({
    id: file.id,
    type: 'photo',
    name: `${file.purpose.replace(/_/g, ' ')} ${index + 1}`,
    by: provider.shortName,
    at: file.createdAt,
    url: file.url,
  }));
  return {
    id: job.id,
    reference: job.reference,
    status,
    service: job.service?.name ?? job.title,
    bookingId: job.id,
    projectId: job.project.id,
    quote: { id: job.id, version: job.quotes.at(-1)?.version ?? 1 },
    provider: {
      id: provider.id,
      name: provider.name,
      shortName: provider.shortName,
      image: provider.image,
      verified: provider.verified,
      type: provider.type,
      trade: provider.trade,
      category: provider.category,
      rating: provider.rating,
      kind: provider.kind,
    },
    assignee: provider.name,
    address: place.line ? `${place.line}, ${place.area}` : (place.area ?? ''),
    location: place.area ?? '',
    area: place.area ?? '',
    requestedAt: job.createdAt,
    visitedAt: toLocalStamp(
      job.visit?.checkedInAt ?? job.visit?.startsAt ?? job.quotes[0]?.sentAt ?? job.createdAt,
    ),
    paidAt: job.money?.payment?.settledAt ?? at(job, 'payment_received') ?? job.updatedAt,
    workAt: job.project.preferredDate ? `${job.project.preferredDate}T09:00` : null,
    startedAt,
    doneAt,
    confirmedAt: job.completion?.completedAt ?? null,
    amount: job.money?.agreedTotalKobo ?? 0,
    transportFee: job.money?.transportKobo ?? 0,
    refunded: null,
    payment: jobPaymentOf(status),
    tasks: taskStatuses(job.tasks ?? [], status),
    updates,
    completion: doneAt
      ? {
          note: job.completion.note ?? '',
          photos: completionPhotos,
          minutesOnSite: minutesBetween(startedAt, doneAt),
        }
      : null,
    change: changeFromApi(currentChange(job)),
    review,
    dispute,
    chatQuoteId: job.id,
    documents,
  };
}
