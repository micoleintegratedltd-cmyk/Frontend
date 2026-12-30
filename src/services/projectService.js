import { api, isMocked, mockResponse, mockError, uploadFile } from './api';
import {
  budgetToApi,
  getJobsOf,
  interestedProviders,
  projectFromApi,
  timeToApi,
} from './adapters/jobs';
import { addressFromApi } from './adapters/customer';
import { categoryIdOf, getApiCategories } from './adapters/shared';
import { mockAddresses } from '@/mocks/addressStore';
import { addressOption } from '@/utils/addresses';
import { answerMockChanges, findMockQuoteFor, toQuote } from '@/mocks/quoteStore';
import { formatCurrency } from '@/utils/format';
import { skipSunday } from '@/mocks/mockDates';
import {
  allMockProjects,
  findMockProject,
  newMockProjectId,
  projectsMock,
  saveMockProject,
  withLabels,
} from '@/mocks/projectStore';
import { findMockProvider } from '@/mocks/providerCatalog';

/** Mock: published projects are kept in mock state; PRJ-4900 has no providers. */

const USE_MOCKS = isMocked('project');

/** Mock only: "this Saturday" from the voice note, as "YYYY-MM-DD". */
function nextSaturday() {
  const date = new Date();
  date.setDate(date.getDate() + ((6 - date.getDay() + 7) % 7 || 7));
  return date.toLocaleDateString('en-CA');
}

const SORTS = {
  best: null, // the backend's own ranking
  nearest: (a, b) => a.distanceKm - b.distanceKm,
  rating: (a, b) => b.rating - a.rating,
  earliest: (a, b) => a.visitAt.localeCompare(b.visitAt),
};

export async function getProjectOptions() {
  const { options } = projectsMock;
  if (USE_MOCKS) {
    const addresses = mockAddresses();
    const home = addresses.find((address) => address.default) ?? addresses[0];
    return mockResponse(
      {
        ...options,
        addresses: addresses.map(addressOption),
        defaults: { ...options.defaults, address: home?.id ?? '' },
      },
      250,
    );
  }

  const [categories, { data }] = await Promise.all([
    getApiCategories(),
    api.get('/customers/me/addresses'),
  ]);
  const addresses = data.map(addressFromApi);
  const home = addresses.find((address) => address.default) ?? addresses[0];
  return {
    ...options,
    categories: categories.map((category) => ({ value: category.slug, label: category.name })),
    addresses: addresses.map(addressOption),
    defaults: { ...options.defaults, address: home?.id ?? '' },
  };
}

/** Uploads one file as soon as it's added, so the draft keeps it. Returns { key }. */
export async function uploadProjectAttachment(file) {
  if (USE_MOCKS) return mockResponse({ key: `mock/projects/${file.name}` }, 700);
  return uploadFile('/projects/attachments/upload', file);
}

/** Always mock (no endpoint). Fields it couldn’t hear are null. */
export async function transcribeVoiceNote({ language }) {
  // No transcription endpoint yet: always mocked.
  const { transcript, details } = projectsMock.voiceResult;
  return mockResponse(
    { language, transcript, details: { ...details, date: nextSaturday() } },
    1500,
  );
}

/** Files uploaded already keep their key; the rest and the voice note upload now. */
async function uploadAttachments(media, voiceNote) {
  const files = media.map((item) => ({ key: item.key, file: item.file, durationSeconds: null }));
  if (voiceNote?.blob) {
    const file = new File([voiceNote.blob], 'voice-note.webm', {
      type: voiceNote.blob.type || 'audio/webm',
    });
    files.push({ file, durationSeconds: voiceNote.seconds ?? null });
  }
  return Promise.all(
    files.map(async ({ key, file, durationSeconds }) => ({
      key: key ?? (await uploadFile('/projects/attachments/upload', file)).key,
      durationSeconds,
    })),
  );
}

/** Saves changes instead when `details.editingId` is set. */
export async function publishProject({ details, media = [], voiceNote = null }) {
  const count = (kind) => media.filter((item) => item.kind === kind).length;
  const attachments = {
    photos: count('image'),
    videos: count('video'),
    documents: count('document'),
    voiceNotes: voiceNote ? 1 : 0,
  };

  if (USE_MOCKS) {
    const existing = details.editingId ? findMockProject(details.editingId) : null;
    const project = {
      matchCount: 4,
      quotesSoFar: 3,
      batch: 0,
      postedAgo: 'just now',
      ...existing,
      id: existing?.id ?? newMockProjectId(),
      status: 'providers-interested',
      title: details.title,
      category: details.category,
      description: details.description,
      address: details.address,
      date: details.date,
      time: details.time,
      budget: details.budget,
      attachments,
    };
    saveMockProject(project);
    return mockResponse(withLabels(project), 800);
  }

  const fields = {
    title: details.title || null,
    description: details.description,
    preferredDate: details.date || null,
    timeSlot: timeToApi(details.time),
    budget: budgetToApi(details.budget),
  };
  if (details.editingId) {
    const { data } = await api.patch(`/projects/${details.editingId}`, fields);
    return projectFromApi(data);
  }
  const { data } = await api.post('/projects', {
    ...fields,
    categoryId: await categoryIdOf(details.category),
    addressId: details.address || null,
    attachments: await uploadAttachments(media, voiceNote),
  });
  return projectFromApi(data);
}

/** Mock only: a row for a provider from the catalog (projects with `providerIds`). */
function toInterestedProvider(id) {
  const provider = findMockProvider(id);
  return {
    id,
    name: provider.name,
    kind: provider.type,
    distanceKm: provider.distanceKm,
    quote: 'Quote pending',
    rating: provider.rating,
    jobs: provider.jobs,
    trust: provider.verificationLabel,
    visitAt: provider.nextAvailable,
    approach: 'Quotes before the site visit',
    approachDetail: 'Visit booked after you pay',
  };
}

const ROW_ACTIONS = { 'book-visit': 'book', visit: 'booking', revised: 'booking' };

/** Mock only: the quote total and the row's button (see interestedProviders in adapters/jobs). */
function mockRowAction(projectId, provider) {
  const stored = findMockQuoteFor({ projectId, providerId: provider.id });
  if (!stored) return { action: 'profile', quoteId: null, bookingId: null };
  const quote = toQuote(stored);
  const ready = quote.status !== 'requested';
  return {
    quote: ready ? formatCurrency(quote.total) : provider.quote,
    action: ROW_ACTIONS[quote.stage] ?? (ready ? 'quote' : 'profile'),
    quoteId: quote.id,
    bookingId: quote.stage === 'visit' || quote.stage === 'revised' ? quote.bookingId : null,
  };
}

function mockProjectProviders(project) {
  if (project.providerIds) return project.providerIds.map(toInterestedProvider);
  return project.batch === null ? [] : (projectsMock.providerBatches[project.batch] ?? []);
}

/** `providers` is empty when nobody suitable was found. */
export async function getProject({ id, sort = 'best' }) {
  if (USE_MOCKS) {
    answerMockChanges();
    const project = findMockProject(id);
    if (!project) {
      return mockError('We couldn’t find this project.', {
        status: 404,
        data: { code: 'NOT_FOUND' },
      });
    }
    const providers = mockProjectProviders(project).map((provider) => ({
      ...provider,
      visitAt: skipSunday(provider.visitAt),
      ...mockRowAction(id, provider),
    }));
    if (SORTS[sort]) providers.sort(SORTS[sort]);
    return mockResponse({ ...withLabels(project), providers }, 300);
  }

  const [{ data: project }, jobs] = await Promise.all([api.get(`/projects/${id}`), getJobsOf(id)]);
  const providers = interestedProviders(project, jobs);
  if (SORTS[sort]) providers.sort(SORTS[sort]);
  return { ...projectFromApi(project, jobs), providers };
}

/** The customer's projects, newest first (without providers). */
export async function getMyProjects() {
  if (USE_MOCKS) return mockResponse(allMockProjects(), 250);

  const [{ data: projects }, { data: jobs }] = await Promise.all([
    api.get('/projects', { params: { tab: 'all' } }),
    api.get('/jobs', { params: { status: 'all' } }),
  ]);
  return projects.map((project) =>
    projectFromApi(
      project,
      jobs.filter((job) => job.projectId === project.id),
    ),
  );
}

/** Skip the providers already seen and send the project to the next best matches. */
export async function requestNewMatches(id) {
  if (USE_MOCKS) {
    const project = findMockProject(id);
    // The sample batches are all plumbers, so other projects run out of matches.
    const next = project.batch === null ? 0 : project.batch + 1;
    const hasNext = !project.providerIds && next < projectsMock.providerBatches.length;
    const batch = hasNext ? next : null;
    saveMockProject({
      ...project,
      providerIds: undefined,
      batch,
      status: batch === null ? 'finding-providers' : 'providers-interested',
    });
    return mockResponse({ id }, 800);
  }

  await api.post(`/projects/${id}/rematch`);
  return { id };
}
