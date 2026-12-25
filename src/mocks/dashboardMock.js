import dashboardJson from './dashboard.json';
import { openMockDisputes } from './disputeSummary';
import { withMockDates } from './mockDates';
import { withMockImages } from './mockImages';
import { getMockState } from './mockState';
import { mockEscrowTotal } from './paymentStore';
import { findMockProject } from './projectStore';
import { findMockProvider } from './providerCatalog';
import { findMockQuoteFor } from './quoteStore';

/** Loaded on demand so the stores it reads stay out of the main bundle. */

/** Mock mode: the next visit the customer booked replaces the sample "Upcoming booking". */
function nextMockBooking() {
  const [next] = Object.values(getMockState().bookings ?? {})
    .filter((booking) => booking.status === 'booked' && new Date(booking.visitAt) > new Date())
    .filter((booking) => findMockQuoteFor(booking)?.status !== 'rejected')
    .sort((a, b) => a.visitAt.localeCompare(b.visitAt));
  if (!next) return null;
  const { name, trade, image } = findMockProvider(next.providerId);
  return {
    projectId: next.projectId,
    status: 'booked',
    startsAt: next.visitAt,
    provider: { name, trade, avatar: image },
  };
}

/** The dashboard with live project statuses, escrow, disputes and the next booked visit. */
export function mockDashboard() {
  const dashboard = withMockImages(withMockDates(dashboardJson));
  dashboard.activeProjects = dashboard.activeProjects
    .map((project) => ({ ...project, status: findMockProject(project.id).status }))
    .filter((project) => project.status !== 'closed');
  dashboard.stats.openProjects.count = dashboard.activeProjects.length;
  dashboard.stats.escrow.amount += mockEscrowTotal();
  dashboard.disputes = openMockDisputes();
  const booking = nextMockBooking();
  if (booking) {
    dashboard.upcomingBooking = booking;
    dashboard.stats.bookings.next = booking.startsAt;
  }
  return dashboard;
}
