import { api, isMocked, mockResponse, uploadFile, mockError } from './api';
import { addressFromApi } from './adapters/customer';
import { rememberRequestTime, requestTimeOf, slotOf } from './adapters/jobs';
import { getApiCategories, providerFromApi } from './adapters/shared';
import { mockAddresses } from '@/mocks/addressStore';
import searchMock from '@/mocks/search.json';
import { visitDays, VISIT_TIMES } from '@/mocks/bookingStore';
import { getMockState, setMockState } from '@/mocks/mockState';
import { newMockProjectId, saveMockProject } from '@/mocks/projectStore';
import { findMockProvider } from '@/mocks/providerCatalog';
import { createMockQuoteRequest } from '@/mocks/quoteStore';
import { addressOption } from '@/utils/addresses';

/** A request creates a project and asks one provider for an initial quote. */

const USE_MOCKS = isMocked('request');
const mockRequests = () => getMockState().requests ?? {};
const categoryOf = (provider) =>
  searchMock.categories.find((item) => item.id === provider.category);

const notFound = (message) => mockError(message, { status: 404, data: { code: 'NOT_FOUND' } });

export async function getRequestOptions({ providerId }) {
  if (USE_MOCKS) {
    const provider = findMockProvider(providerId);
    if (!provider) return notFound('We couldn’t find this provider.');
    const category = categoryOf(provider);
    const addresses = mockAddresses();
    const home = addresses.find((item) => item.default) ?? addresses[0];
    const services = provider.services?.map((service) => service.name) ?? category.services;
    return mockResponse({
      provider,
      services: services.map((name) => ({ value: name, label: `${category.label} · ${name}` })),
      times: VISIT_TIMES,
      firstDay: visitDays()[0],
      nextAvailable: provider.nextAvailable,
      addresses: addresses.map(addressOption),
      address: home?.id ?? '',
    });
  }

  const [{ data }, categories, { data: saved }] = await Promise.all([
    api.get(`/discovery/providers/${providerId}`),
    getApiCategories(),
    api.get('/customers/me/addresses'),
  ]);
  const addresses = saved.map(addressFromApi);
  const provider = providerFromApi(data);
  const category = categories.find((item) => item.slug === data.category);
  const names = data.services?.length
    ? data.services
    : (category?.services ?? []).map((service) => service.name);
  const home = addresses.find((address) => address.default) ?? addresses[0];
  return {
    provider,
    services: names.map((name) => ({
      value: name,
      label: `${category?.name ?? data.trade} · ${name}`,
    })),
    times: VISIT_TIMES,
    firstDay: visitDays()[0],
    nextAvailable: provider.nextAvailable?.slice(0, 16) ?? null,
    addresses: addresses.map(addressOption),
    address: home?.id ?? '',
  };
}

export async function sendRequest({ details, media = [], voiceNote = null }) {
  if (USE_MOCKS) {
    const { providerId, service, address, description, visitAt, notes } = details;
    const provider = findMockProvider(providerId);
    const count = (kind) => media.filter((item) => item.kind === kind).length;
    const project = {
      id: newMockProjectId(),
      title: service,
      service,
      status: 'quote-pending',
      postedAgo: 'just now',
      category: provider.category,
      description: [description, notes].filter(Boolean).join(' '),
      address,
      date: visitAt.split('T')[0],
      time: '',
      budget: 'quote',
      attachments: {
        photos: count('image'),
        videos: 0,
        documents: count('document'),
        voiceNotes: voiceNote ? 1 : 0,
      },
      matchCount: 4,
      quotesSoFar: 0,
      batch: null,
      providerIds: [providerId],
      requestedFrom: provider.name,
    };
    saveMockProject(project);
    createMockQuoteRequest({ projectId: project.id, providerId, preferredAt: visitAt });
    const request = {
      id: `RQ-${Date.now().toString().slice(-5)}`,
      projectId: project.id,
      serviceLabel: `${categoryOf(provider).label} · ${service}`,
      visitAt,
      status: 'requested',
      provider: { id: provider.id, name: provider.name, shortName: provider.shortName },
    };
    setMockState({ requests: { ...mockRequests(), [request.id]: request } });
    return mockResponse(request, 800);
  }

  const { providerId, service, address, description, visitAt, notes } = details;
  const [{ data: providerData }, categories] = await Promise.all([
    api.get(`/discovery/providers/${providerId}`),
    getApiCategories(),
  ]);
  const category = categories.find((item) => item.slug === providerData.category);
  const attachments = await Promise.all(
    [
      ...media.map((item) => ({ file: item.file, durationSeconds: null })),
      ...(voiceNote?.blob
        ? [
            {
              file: new File([voiceNote.blob], 'voice-note.webm', {
                type: voiceNote.blob.type || 'audio/webm',
              }),
              durationSeconds: voiceNote.seconds ?? null,
            },
          ]
        : []),
    ].map(async ({ file, durationSeconds }) => ({
      key: (await uploadFile('/projects/attachments/upload', file)).key,
      durationSeconds,
    })),
  );
  const { data: project } = await api.post('/projects', {
    categoryId: category?.id,
    serviceId: category?.services.find((item) => item.name === service)?.id ?? null,
    title: service,
    description: [description, notes].filter(Boolean).join('\n\n') || service,
    preferredDate: visitAt.split('T')[0],
    timeSlot: slotOf(visitAt),
    budget: 'open',
    addressId: address || null,
    providerId,
    attachments,
  });
  rememberRequestTime(project.id, visitAt);
  return toRequest(project, visitAt, category);
}

function toRequest(project, visitAt, category) {
  const provider = providerFromApi(project.requests[0].provider);
  return {
    id: project.id,
    projectId: project.id,
    serviceLabel: `${category?.name ?? project.category.name} · ${project.title}`,
    visitAt,
    status: 'requested',
    provider: { id: provider.id, name: provider.name, shortName: provider.shortName },
  };
}

export async function getRequest({ id }) {
  if (USE_MOCKS) {
    const request = mockRequests()[id];
    return request ? mockResponse(request, 150) : notFound('We couldn’t find this request.');
  }

  const { data: project } = await api.get(`/projects/${id}`);
  return toRequest(project, requestTimeOf(project), project.category);
}
