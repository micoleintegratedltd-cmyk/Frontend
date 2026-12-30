/** API case status (+ outcome) → the app's dispute status. */
export function disputeStatusOf(dispute) {
  if (dispute.status === 'withdrawn') return 'withdrawn';
  if (dispute.outcome) {
    if (/customer|refund/.test(dispute.outcome)) return 'refunded';
    if (/provider|release/.test(dispute.outcome)) return 'released';
    return 'closed';
  }
  return dispute.status === 'awaiting_provider' ? 'awaiting-response' : 'reviewing';
}

/** Extra-money report status. */
export const reportStatusOf = (report) => (report.outcome ? 'resolved' : 'reviewing');

// App reasons (DISPUTE_REASONS) ↔ the API's.
const REASONS = {
  'Work not completed as agreed': 'not_as_agreed',
  'Poor quality': 'poor_quality',
  'Damage to property': 'damage_to_property',
};
const REASON_LABELS = {
  poor_quality: 'Poor quality',
  incomplete_work: 'Work not completed as agreed',
  not_as_agreed: 'Work not completed as agreed',
  damage_to_property: 'Damage to property',
  other: 'Other',
};
export const reasonToApi = (label) => REASONS[label] ?? 'other';

// Extra-money reports: how the provider asked.
const ASKED_VIA = {
  'in-person': 'in_person',
  phone: 'phone_call',
  chat: 'in_app_chat',
  transfer: 'other',
};
export const askedViaToApi = (how) => ASKED_VIA[how] ?? 'other';
const askedViaFromApi = (via) =>
  Object.keys(ASKED_VIA).find((key) => ASKED_VIA[key] === via) ?? 'transfer';

const fileFromCase = (file, index) => ({
  name: file.url?.split('?')[0].split('/').pop() ?? `file-${index + 1}`,
  kind: file.contentType?.startsWith('video') ? 'video' : 'image',
  url: file.url,
});

const BY = { customer: 'you', provider: 'provider' };
const TITLES = {
  dispute_opened: 'You raised this dispute',
  provider_responded: null,
  update: 'Update',
  report_sent: 'You reported this',
};

/** The job a case is about, from a job list item. */
export function caseJobSummary(job) {
  if (!job) return null;
  return {
    id: job.id,
    service: job.service?.name ?? job.title,
    bookingId: job.id,
    projectId: job.projectId ?? null,
    amount: job.agreedTotalKobo ?? 0,
    quote: { id: job.id, version: job.latestQuote?.version ?? 1 },
    chatQuoteId: job.id,
    provider: {
      id: job.provider.id,
      name: job.provider.name,
      shortName: job.provider.name.split(' ')[0],
    },
  };
}

const decisionText = (decision) =>
  decision
    ? (decision.summary ?? decision.note ?? decision.text ?? 'AskMico decided this case.')
    : null;

/** API case (dispute) → the app's dispute. */
export function disputeFromApi(item, job) {
  const status = disputeStatusOf(item);
  const respondBy = item.respondBy ? new Date(item.respondBy) : null;
  const providerName = job?.provider.name ?? 'The provider';
  const updates = (item.timeline ?? [])
    .map((event, index) => ({
      id: `${event.type}-${index}`,
      by: BY[event.actor] ?? 'support',
      title:
        event.actor === 'provider'
          ? providerName
          : (TITLES[event.type] ?? (event.actor === 'customer' ? 'You' : 'AskMico support')),
      text: event.note ?? '',
      at: event.at,
    }))
    .sort((a, b) => b.at.localeCompare(a.at));
  return {
    id: item.id,
    reference: item.reference,
    status,
    open: ['awaiting-response', 'reviewing'].includes(status),
    reason: REASON_LABELS[item.reason] ?? 'Other',
    description: item.description ?? '',
    files: (item.files ?? []).filter((file) => file.fromCustomer).map(fileFromCase),
    openedAt: item.createdAt,
    respondBy: item.respondBy,
    hoursLeft: respondBy ? Math.max(0, Math.ceil((respondBy - Date.now()) / 3600000)) : 0,
    providerRespondedAt: item.respondedAt ?? null,
    providerResponse: item.providerResponse ?? null,
    resolvedAt: item.decision?.at ?? item.decision?.decidedAt ?? null,
    withdrawnAt: null,
    refund: item.decision?.customerKobo ?? null,
    decision: decisionText(item.decision),
    updates,
    job,
  };
}

/** API case (extra money report) → the app's report. */
export function reportFromApi(item, job) {
  return {
    id: item.id,
    reference: item.reference,
    status: reportStatusOf(item),
    who: job && item.askedBy?.startsWith(job.provider.name) ? 'provider' : 'staff',
    amount: item.amountKobo ?? 0,
    how: askedViaFromApi(item.askedVia),
    description: item.description ?? '',
    files: (item.files ?? []).map(fileFromCase),
    paid: /I paid it/.test(item.description ?? '') ? 'yes' : 'no',
    sentAt: item.createdAt,
    reviewingAt: item.createdAt,
    contactedAt: item.decision ? item.updatedAt : null,
    decidedAt: item.decision ? item.updatedAt : null,
    reply: decisionText(item.decision),
    job,
  };
}
