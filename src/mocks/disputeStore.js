import disputesJson from './disputes.json';
import { minutesAgo, toMockIso, withMockDates } from './mockDates';
import { getMockState, setMockState } from './mockState';

const seeds = withMockDates(disputesJson.disputes).map(({ openedMinutesAgo, ...dispute }) => ({
  ...dispute,
  openedAt: dispute.openedAt ?? minutesAgo(openedMinutesAgo),
}));
const savedDisputes = () => getMockState().disputes ?? {};
const PROVIDER_REPLY_AFTER_MS = 10000;

export function saveMockDispute(dispute) {
  setMockState({ disputes: { ...savedDisputes(), [dispute.id]: dispute } });
  return dispute;
}

/** Disputes the customer raised get the provider's answer after a few seconds. */
function withReply(dispute) {
  const waited = Date.now() - new Date(dispute.raisedAt ?? 0) > PROVIDER_REPLY_AFTER_MS;
  if (dispute.status !== 'awaiting-response' || !dispute.raisedAt || !waited) return dispute;
  return saveMockDispute({
    ...dispute,
    status: 'reviewing',
    providerRespondedAt: toMockIso(new Date()),
    providerResponse: disputesJson.providerReply,
  });
}

/** Every dispute, newest first. */
export function mockDisputes() {
  const saved = savedDisputes();
  const created = Object.values(saved)
    .filter((dispute) => !seeds.some((seed) => seed.id === dispute.id))
    .reverse();
  return [...created, ...seeds.map((seed) => saved[seed.id] ?? seed)].map(withReply);
}

export const findMockDispute = (id) => mockDisputes().find((dispute) => dispute.id === id) ?? null;

export const updateMockDispute = (id, changes) =>
  saveMockDispute({ ...findMockDispute(id), ...changes });

export function newMockDisputeId() {
  const numbers = mockDisputes().map((dispute) => Number(dispute.id.replace(/\D/g, '')));
  return `DSP-${Math.max(...numbers) + 1}`;
}

export const mockReportReply = disputesJson.reportReply;

// Extra-money reports (XM-…): AskMico starts reviewing after 3 s and resolves after 8 s.
const savedReports = () => getMockState().reports ?? {};
const REPORT_REVIEW_AFTER_MS = 3000;
const REPORT_RESOLVE_AFTER_MS = 8000;

export function saveMockReport(report) {
  setMockState({ reports: { ...savedReports(), [report.id]: report } });
  return report;
}

function withProgress(report) {
  const waited = Date.now() - new Date(report.sentAtIso);
  let next = report;
  if (next.status === 'sent' && waited > REPORT_REVIEW_AFTER_MS) {
    next = { ...next, status: 'reviewing', reviewingAt: toMockIso(new Date()) };
  }
  if (next.status === 'reviewing' && waited > REPORT_RESOLVE_AFTER_MS) {
    const at = toMockIso(new Date());
    next = { ...next, status: 'resolved', contactedAt: at, decidedAt: at };
  }
  return next === report ? report : saveMockReport(next);
}

export function findMockReport(id) {
  const report = savedReports()[id];
  return report ? withProgress(report) : null;
}

/** Report numbers carry on from the last sample case, XM-103. */
export const newMockReportId = () => `XM-${104 + Object.keys(savedReports()).length}`;
