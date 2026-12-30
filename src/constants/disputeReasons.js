/** Why a customer raises a dispute. */
export const DISPUTE_REASONS = [
  'Work not completed as agreed',
  'Poor quality',
  'Provider didn’t show up',
  'Overcharged',
  'Damage to property',
  'Other',
];

/** Dispute status → label and StatusPill tone. `refunded` adds the amount. */
export const DISPUTE_STATUS = {
  'awaiting-response': {
    label: 'Awaiting response',
    caseLabel: 'Awaiting provider',
    tone: 'warning',
  },
  reviewing: { label: 'AskMico reviewing', caseLabel: 'AskMico reviewing', tone: 'primary' },
  refunded: { label: 'Refunded', caseLabel: 'Refunded', tone: 'success' },
  released: { label: 'Funds released', caseLabel: 'Funds released', tone: 'neutral' },
  closed: { label: 'Closed', caseLabel: 'Closed', tone: 'neutral' },
  withdrawn: { label: 'Withdrawn', caseLabel: 'Withdrawn', tone: 'neutral' },
};

export const isOpenDispute = (dispute) =>
  ['awaiting-response', 'reviewing'].includes(dispute.status);

/** Extra-money report status → label and StatusPill tone. */
export const REPORT_STATUS = {
  sent: { label: 'Sent', tone: 'primary' },
  reviewing: { label: 'AskMico reviewing', tone: 'warning' },
  resolved: { label: 'Resolved', tone: 'success' },
};
