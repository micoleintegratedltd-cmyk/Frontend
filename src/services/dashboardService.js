import { api, isMocked, mockResponse } from './api';
import customerMock from '@/mocks/customer.json';
import { withMockImages } from '@/mocks/mockImages';
import { getMockState } from '@/mocks/mockState';
import { mockSetup } from '@/mocks/setupStore';
import { projectFromApi, toLocalStamp } from './adapters/jobs';
import { providerFromApi } from './adapters/shared';
import { formatAge } from '@/utils/format';

const USE_MOCKS = isMocked('dashboard');

export function setupFromApi(setup) {
  return {
    complete: setup.requiredDone === setup.requiredTotal,
    readyToPost: setup.readyToPost,
    done: setup.steps.filter((step) => step.done).length,
    total: setup.steps.length,
    steps: setup.steps.map((step) => ({
      id: step.key,
      label: step.label,
      required: step.required,
      done: step.done,
    })),
  };
}

// While the setup can't be loaded, nothing is held back here: Review checks it again.
const UNKNOWN_SETUP = { complete: true, readyToPost: null, done: 0, total: 0, steps: [] };

/** The name for the user card when the customer account can't be loaded (e.g. a new account). */
async function fallbackUser() {
  const me = await api
    .get('/auth/me')
    .then(({ data }) => data)
    .catch(() => null);
  const name = me?.fullName?.trim() || 'Your account';
  return { firstName: name.split(' ')[0], name, roleLabel: 'Customer', avatar: null };
}

/** Never rejects: the name falls back to GET /auth/me, then "Your account". */
export async function getCustomerShell() {
  if (USE_MOCKS) {
    const shell = withMockImages(customerMock);
    // Edit profile (account settings) changes the name and photo.
    const profile = getMockState().account?.profile;
    if (profile) {
      shell.user = {
        ...shell.user,
        name: profile.fullName,
        firstName: profile.fullName.split(' ')[0],
        avatar: profile.photoUrl,
      };
    }
    shell.setup = mockSetup();
    return mockResponse(shell, 250);
  }

  const [account, setup] = await Promise.allSettled([
    api.get('/customers/me/account').then(({ data }) => data),
    api.get('/customers/me/setup').then(({ data }) => data),
  ]);
  const name = account.value?.fullName?.trim();
  return {
    user: name
      ? {
          firstName: name.split(' ')[0],
          name,
          roleLabel: 'Customer',
          avatar: account.value.photoUrl,
        }
      : await fallbackUser(),
    setup: setup.status === 'fulfilled' ? setupFromApi(setup.value) : UNKNOWN_SETUP,
  };
}

export async function getUnreadCounts() {
  if (USE_MOCKS) {
    // Loaded on demand so the chat and notification mocks stay out of the main bundle.
    const [{ totalMockUnread }, { totalMockUnreadNotifications }] = await Promise.all([
      import('@/mocks/messageStore'),
      import('@/mocks/notificationStore'),
    ]);
    return mockResponse(
      { messages: totalMockUnread(), notifications: totalMockUnreadNotifications() },
      0,
    );
  }

  const [notifications, conversations] = await Promise.all([
    api.get('/notifications/unread-count').then(({ data }) => data.unread),
    api.get('/conversations').then(({ data }) => data),
  ]);
  return {
    messages: conversations.reduce((total, conversation) => total + conversation.unread, 0),
    notifications,
  };
}

/** Shapes: src/mocks/dashboard.json. */
export async function getDashboard() {
  if (USE_MOCKS) {
    // Loaded on demand so the project, quote and dispute mocks stay out of the main bundle.
    const { mockDashboard } = await import('@/mocks/dashboardMock');
    return mockResponse(mockDashboard());
  }

  const get = (url, params) => api.get(url, { params }).then(({ data }) => data);
  const [projects, jobs, board, disputes, nearby] = await Promise.all([
    get('/projects', { tab: 'active' }),
    get('/jobs', { status: 'active' }),
    get('/jobs/dashboard'),
    get('/disputes').catch(() => []),
    get('/discovery/search', { limit: 2 }).catch(() => ({ results: [] })),
  ]);
  const today = new Date().toLocaleDateString('en-CA');
  const openQuotes = jobs.filter((job) => job.latestQuote?.status === 'sent');
  const visits = jobs
    .filter((job) => job.visitStartsAt && new Date(job.visitStartsAt) > new Date())
    .sort((a, b) => a.visitStartsAt.localeCompare(b.visitStartsAt));
  const held = ['ready', 'in_progress', 'awaiting_confirmation', 'awaiting_top_up'];
  const active = projects
    .map((project) =>
      projectFromApi(
        project,
        jobs.filter((job) => job.projectId === project.id),
      ),
    )
    .filter((project) => project.status !== 'closed' && project.status !== 'completed');
  const next = visits[0];
  const jobTitle = Object.fromEntries(jobs.map((job) => [job.id, job]));
  const SHORT_TYPES = { artisan: 'Artisan', 'sole-business': 'Business', agency: 'Agency' };

  return {
    stats: {
      openProjects: {
        count: active.length,
        providersAccepted: projects.reduce(
          (total, project) => total + (project.providers?.accepted ?? 0),
          0,
        ),
      },
      quotes: {
        count: openQuotes.length,
        expiringToday: openQuotes.filter((job) => job.latestQuote.validUntil === today).length,
      },
      bookings: { count: visits.length, next: next ? toLocalStamp(next.visitStartsAt) : null },
      escrow: {
        amount: jobs
          .filter((job) => held.includes(job.status))
          .reduce((total, job) => total + (job.agreedTotalKobo ?? 0), 0),
      },
    },
    activeProjects: active.map((project) => {
      const listed = projects.find((item) => item.id === project.id);
      const quoted = openQuotes.find((job) => job.projectId === project.id);
      return {
        id: project.id,
        title: project.title,
        category: project.categoryLabel,
        area: project.area,
        providerCount: listed.providers?.accepted ?? 0,
        status: project.status,
        ...(quoted && { quoteId: quoted.id }),
      };
    }),
    upcomingBooking: next
      ? {
          projectId: next.projectId,
          status: 'booked',
          startsAt: toLocalStamp(next.visitStartsAt),
          provider: {
            name: next.provider.name,
            trade: next.provider.trade,
            avatar: next.provider.photoUrl,
          },
        }
      : null,
    updates: board.needsAction.map((job) =>
      job.nextStep === 'review_quote'
        ? {
            id: job.id,
            type: 'quote',
            title: `New quote from ${job.provider.name}`,
            amount: job.latestQuote?.totalKobo ?? 0,
            duration: `${job.latestQuote?.durationDays ?? 1} day${job.latestQuote?.durationDays === 1 ? '' : 's'}`,
            ago: formatAge(job.updatedAt),
            quoteId: job.id,
          }
        : {
            id: job.id,
            type: 'visit-requests',
            title: `${job.provider.name} needs an answer on “${job.title}”`,
            ago: formatAge(job.updatedAt),
            projectId: job.projectId,
          },
    ),
    recommended: nearby.results.map((item) => {
      const provider = providerFromApi(item);
      return { ...provider, type: SHORT_TYPES[provider.kind] };
    }),
    disputes: disputes
      .filter((dispute) => !dispute.outcome)
      .map((dispute) => {
        const job = jobTitle[dispute.jobId];
        const hoursLeft = dispute.respondBy
          ? Math.max(0, Math.ceil((new Date(dispute.respondBy) - Date.now()) / 3600000))
          : 0;
        return {
          id: dispute.id,
          title: job?.title ?? dispute.reference,
          provider: job?.provider.name ?? '',
          summary:
            dispute.status === 'awaiting_provider'
              ? `open, ${hoursLeft} h left to respond`
              : 'AskMico reviewing',
        };
      }),
  };
}
