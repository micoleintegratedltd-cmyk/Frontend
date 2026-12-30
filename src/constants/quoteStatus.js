/** Quote status → label and StatusPill tone. */
export const QUOTE_STATUS = {
  requested: { label: 'Requested', tone: 'neutral' },
  received: { label: 'Quote received', tone: 'primary' },
  negotiating: { label: 'Negotiating', tone: 'warning' },
  'changes-requested': { label: 'Changes requested', tone: 'warning' },
  revised: { label: 'Revised', tone: 'violet' },
  accepted: { label: 'Accepted', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'danger' },
};

/** The customer can still accept, change or reject these. */
const OPEN_STATUSES = ['received', 'negotiating', 'changes-requested', 'revised'];
export const isOpenQuote = (quote) => OPEN_STATUSES.includes(quote.status);

/** Filter tabs above the quotes table. */
export const QUOTE_FILTERS = [
  { value: 'all', label: 'All', statuses: null },
  { value: 'awaiting', label: 'Awaiting response', statuses: ['requested', 'changes-requested'] },
  { value: 'received', label: 'Quote received', statuses: ['received', 'revised'] },
  { value: 'negotiating', label: 'Negotiating', statuses: ['negotiating'] },
  { value: 'accepted', label: 'Accepted', statuses: ['accepted'] },
];
