/** A job in the shape BookingSummary (payments) expects. `total` defaults to the job's amount. */
export const bookingOf = (job, total = job.amount) => ({
  bookingId: job.bookingId,
  provider: job.provider,
  service: job.service,
  workAt: job.workAt,
  total,
});
