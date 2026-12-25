import { api, isMocked, mockResponse, mockError } from './api';
import { providerFromApi, reviewFromApi } from './adapters/shared';
import searchMock from '@/mocks/search.json';
import {
  findMockProvider,
  mockProfileDefaults,
  allMockProviders,
  mockReviews,
  mockSavedIds,
  toProviderSummary,
} from '@/mocks/providerCatalog';
import { getMockState, setMockState } from '@/mocks/mockState';

/** Mock: only Chidi Okeke has a full profile; others use `profileDefaults`. */

const USE_MOCKS = isMocked('provider');
const savedIds = () => getMockState().savedProviders ?? mockSavedIds;

const notFound = () =>
  mockError('We couldn’t find this provider.', { status: 404, data: { code: 'NOT_FOUND' } });

function mockProfile(provider) {
  const { about, badges, ratingShares, portfolio, portfolioCount } = mockProfileDefaults;
  const category = searchMock.categories.find((item) => item.id === provider.category);
  const text = { name: provider.name, areas: provider.areas, years: provider.experienceYears };
  return {
    badge: badges[provider.kind],
    about: about
      .replace('{trade}', category.label.toLowerCase())
      .replace(/\{(\w+)\}/g, (_, key) => text[key]),
    services: category.services.map((name, index) => ({
      name,
      priceFrom: provider.priceFrom + index * 500000, // ₦5,000 steps (kobo)
    })),
    portfolio,
    portfolioCount,
    ratingBreakdown: Object.fromEntries(
      Object.entries(ratingShares).map(([stars, share]) => [
        stars,
        Math.round(share * provider.reviewCount),
      ]),
    ),
    profileVerification: provider.verificationLabel,
    ...provider,
  };
}

export async function getProvider({ id }) {
  if (USE_MOCKS) {
    const provider = findMockProvider(id);
    if (!provider) return notFound();
    const similarIds = allMockProviders()
      .filter((item) => item.category === provider.category && item.id !== id)
      .slice(0, 2)
      .map((item) => item.id);
    return mockResponse({ ...mockProfile(provider), similarIds, saved: savedIds().includes(id) });
  }

  const [{ data }, reviews] = await Promise.all([
    api.get(`/discovery/providers/${id}`),
    liveReviews(id),
  ]);
  const provider = providerFromApi(data);
  const similar = await api
    .get('/discovery/search', { params: { category: data.category, limit: 3 } })
    .then(({ data: found }) => found.results.filter((item) => item.id !== id))
    .catch(() => []);
  const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach((review) => {
    breakdown[review.stars] += 1;
  });
  return {
    ...provider,
    badge: provider.verified ? mockProfileDefaults.badges[provider.kind] : null,
    ratingBreakdown: breakdown,
    similarIds: similar.slice(0, 2).map((item) => item.id),
  };
}

// Up to 50 recent reviews; filtering and "Show more" happen here.
async function liveReviews(id) {
  const { data } = await api.get(`/reviews/providers/${id}`, { params: { limit: 50 } });
  return data.reviews.map(reviewFromApi);
}

const REVIEW_FILTERS = {
  all: () => true,
  photos: (review) => review.photos.length > 0,
  'five-stars': (review) => review.stars === 5,
  recent: (review) => review.daysAgo <= 14,
};

export async function getProviderReviews({ id, filter = 'all', limit = 3 }) {
  if (USE_MOCKS) {
    const all = mockReviews[id] ?? mockProfileDefaults.reviews;
    const matches = all.filter(REVIEW_FILTERS[filter] ?? REVIEW_FILTERS.all);
    return mockResponse({ reviews: matches.slice(0, limit), hasMore: matches.length > limit }, 250);
  }

  const matches = (await liveReviews(id)).filter(REVIEW_FILTERS[filter] ?? REVIEW_FILTERS.all);
  return { reviews: matches.slice(0, limit), hasMore: matches.length > limit };
}

/** Unknown ids are left out. */
export async function compareProviders({ ids }) {
  if (USE_MOCKS) {
    const providers = ids.map(findMockProvider).filter(Boolean);
    const categories = providers.map((provider) => provider.category);
    const suggestions = allMockProviders()
      .filter((provider) => !ids.includes(provider.id))
      .filter((provider) =>
        categories.length
          ? categories.includes(provider.category)
          : savedIds().includes(provider.id),
      )
      .map(toProviderSummary);
    return mockResponse({ providers, suggestions });
  }

  const providers = ids.length
    ? (await api.get('/discovery/compare', { params: { ids } })).data.map(providerFromApi)
    : [];
  const category = providers[0]?.category;
  const pool = category
    ? (await api.get('/discovery/search', { params: { category, limit: 8 } })).data.results
    : (await api.get('/discovery/saved')).data.providers;
  return {
    providers: ids.map((id) => providers.find((item) => item.id === id)).filter(Boolean),
    suggestions: pool.filter((item) => !ids.includes(item.id)).map(providerFromApi),
  };
}

/** Saved providers, last saved first: [provider card + { category, categoryLabel }]. */
export async function getSavedProviders() {
  if (USE_MOCKS) {
    const labels = Object.fromEntries(searchMock.categories.map(({ id, label }) => [id, label]));
    return mockResponse(
      savedIds()
        .map(findMockProvider)
        .filter(Boolean)
        .map((provider) => ({
          ...toProviderSummary(provider),
          category: provider.category,
          categoryLabel: labels[provider.category],
        })),
    );
  }

  const { data } = await api.get('/discovery/saved');
  const labels = Object.fromEntries(data.categories.map((item) => [item.slug, item.name]));
  return data.providers.map((item) => ({
    ...providerFromApi(item),
    categoryLabel: labels[item.category] ?? item.trade,
  }));
}

/** Save a provider for later. Returns { id, saved: true }. */
export async function saveProvider(id) {
  if (USE_MOCKS) {
    if (!findMockProvider(id)) return notFound();
    setMockState({ savedProviders: [id, ...savedIds().filter((item) => item !== id)] });
    return mockResponse({ id, saved: true }, 250);
  }

  await api.put(`/discovery/saved/${id}`);
  return { id, saved: true };
}

/** Remove a saved provider. Returns { id, saved: false }. */
export async function unsaveProvider(id) {
  if (USE_MOCKS) {
    setMockState({ savedProviders: savedIds().filter((item) => item !== id) });
    return mockResponse({ id, saved: false }, 250);
  }

  await api.delete(`/discovery/saved/${id}`);
  return { id, saved: false };
}
