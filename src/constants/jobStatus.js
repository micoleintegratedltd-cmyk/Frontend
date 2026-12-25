/** Job status → label, StatusPill tone and the My projects filter it belongs to. */
export const JOB_STATUS = {
  upcoming: { label: 'Upcoming', tone: 'neutral', group: 'upcoming' },
  'in-progress': { label: 'In progress', tone: 'primary', group: 'in-progress' },
  'change-requested': { label: 'Change requested', tone: 'primary', group: 'in-progress' },
  'top-up-due': { label: 'Top-up due', tone: 'warning', group: 'in-progress' },
  'awaiting-confirmation': {
    label: 'Awaiting confirmation',
    tone: 'warning',
    group: 'awaiting-confirmation',
  },
  stopped: { label: 'Stopped', tone: 'danger', group: 'completed' },
  completed: { label: 'Completed', tone: 'success', group: 'completed' },
  refunded: { label: 'Refunded', tone: 'neutral', group: 'completed' },
  disputed: { label: 'Dispute open', tone: 'danger', group: 'awaiting-confirmation' },
};

/** Money on a job or project (Payment column). */
export const JOB_PAYMENT = {
  none: { label: 'Not paid yet', tone: 'neutral' },
  due: { label: 'Awaiting payment', tone: 'warning' },
  'awaiting-confirmation': { label: 'Transfer pending', tone: 'primary' },
  held: { label: 'Escrow funded', tone: 'success' },
  'top-up-due': { label: 'Top-up due', tone: 'warning' },
  'refund-pending': { label: 'Refund pending', tone: 'warning' },
  released: { label: 'Released', tone: 'neutral' },
  refunded: { label: 'Refunded', tone: 'neutral' },
};

/** My projects filters. */
export const JOB_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'awaiting-confirmation', label: 'Awaiting confirmation' },
  { value: 'completed', label: 'Completed' },
];

/** Still running: the customer can ask for a change or report extra money. */
export const isActiveJob = (job) =>
  ['upcoming', 'in-progress', 'change-requested', 'top-up-due'].includes(job.status);

/** Why the customer declines a provider's change (one is required). */
export const CHANGE_DECLINE_REASONS = [
  'The price is too high',
  'I don’t think the extra work is needed',
  'I didn’t get a clear reason or photos',
  'I want to use another provider',
  'Something else',
];

/** The customer can ask the provider to change the job. */
export const canAskForChange = (job) =>
  ['upcoming', 'in-progress'].includes(job.status) && job.change?.status !== 'asked';
