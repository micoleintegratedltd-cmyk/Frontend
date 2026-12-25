/** Payment status → label and StatusPill tone (Payments tab). */
export const PAYMENT_STATUS = {
  due: { label: 'Payment due', tone: 'warning' },
  'awaiting-confirmation': { label: 'Awaiting confirmation', tone: 'primary' },
  held: { label: 'Held in escrow', tone: 'success' },
  paid: { label: 'Paid', tone: 'success' },
  refunded: { label: 'Refunded', tone: 'neutral' },
  underpaid: { label: 'Underpaid · refund on its way', tone: 'danger' },
};
