import bookingsJson from './bookings.json';
import { mockDay, skipSunday, withMockDates } from './mockDates';
import { getMockState, setMockState } from './mockState';
import { mockBookingTriggers } from './providerCatalog';
import { formatHour } from '@/utils/format';

/** FlowRight Plumbing suggests a new time, AquaFix declines, everyone else accepts. */
const samples = Object.fromEntries(
  withMockDates(bookingsJson.bookings).map((booking) => [
    booking.id,
    { ...booking, visitAt: skipSunday(booking.visitAt) },
  ]),
);

export const VISIT_TIMES = ['09:00', '10:00', '12:00', '14:00', '16:00', '17:00'];
const VISIT_DAYS = 5;

/** Bookings the customer made or changed in this browser, by id. */
export const savedMockBookings = () => getMockState().bookings ?? {};
/** Every booking, by id. */
export const mockBookings = () => ({ ...samples, ...savedMockBookings() });

export const saveMockBooking = (booking) =>
  setMockState({ bookings: { ...savedMockBookings(), [booking.id]: booking } });

const isSunday = (day) => new Date(`${day}T12:00`).getDay() === 0;

/** The next `count` working days (Mon–Sat), starting tomorrow. */
export function visitDays(count = VISIT_DAYS) {
  const days = [];
  for (let offset = 1; days.length < count; offset += 1) {
    if (!isSunday(mockDay(offset))) days.push(mockDay(offset));
  }
  return days;
}

/** Four hours later the same day (10 AM → 2 PM), or 9 AM on another day when that's too late. */
function suggestNewTime(visitAt) {
  const [day, time] = visitAt.split('T');
  const later = `${String(Number(time.slice(0, 2)) + 4).padStart(2, '0')}:${time.slice(3)}`;
  const nextDay = visitDays().find((item) => item > day) ?? visitDays()[0];
  const suggestedAt = later <= '17:00' ? `${day}T${later}` : `${nextDay}T09:00`;
  const reason = time < '12:00' ? 'in the morning' : 'in the afternoon';
  return { suggestedAt, note: `I have another job ${reason}. Is ${formatHour(suggestedAt)} okay?` };
}

/** How the provider answers a new request. */
function mockAnswer(providerId, visitAt) {
  const { suggestsNewTime, declines, noReplyYet } = mockBookingTriggers;
  if (providerId === suggestsNewTime) return { status: 'new-time', ...suggestNewTime(visitAt) };
  if (providerId === declines) return { status: 'declined' };
  if (providerId === noReplyYet) return { status: 'requested' };
  return { status: 'booked', acceptedBy: 'provider' };
}

/** Create and store the site visit for a paid quote, with the provider's answer. */
export function createMockBooking({ id, quoteId, projectId, providerId, visitAt, note = null }) {
  const answer = mockAnswer(providerId, visitAt);
  const booking = {
    id,
    quoteId,
    projectId,
    providerId,
    visitAt,
    customerNote: note,
    suggestedAt: null,
    note: null,
    acceptedBy: null,
    ...answer,
    bookedAt: answer.status === 'booked' ? new Date().toISOString() : null,
  };
  saveMockBooking(booking);
  return booking;
}
