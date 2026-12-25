/** Site visit booking status → label and StatusPill tone (Booking tab). */
export const BOOKING_STATUS = {
  requested: { label: 'Waiting for reply', tone: 'neutral' },
  booked: { label: 'Visit booked', tone: 'success' },
  'new-time': { label: 'New time suggested', tone: 'warning' },
  declined: { label: 'Declined', tone: 'danger' },
};
