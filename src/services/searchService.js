import { api, isMocked, mockResponse } from './api';
import { getApiCategories, providerFromApi, providerTypeToApi, slugify } from './adapters/shared';
import searchMock from '@/mocks/search.json';
import { allMockProviders, toProviderSummary } from '@/mocks/providerCatalog';
import { withMockImages } from '@/mocks/mockImages';
import { getMockState, setMockState } from '@/mocks/mockState';
import { RESULT_LIMIT } from '@/constants/searchFilters';

const USE_MOCKS = isMocked('search');
const MAX_RECENT = 5;

const recentSearches = () => getMockState().recentSearches ?? searchMock.recentSearches;

function rememberSearch(query) {
  const same = (item) => item.query.toLowerCase() === query.toLowerCase();
  const label = recentSearches().find(same)?.label ?? query;
  const others = recentSearches().filter((item) => !same(item));
  setMockState({ recentSearches: [{ label, query }, ...others].slice(0, MAX_RECENT) });
}

/** Category for a query: by id, by label, or by a keyword in the text ("leak" → plumbing). */
function matchCategory({ q = '', category }) {
  const { categories } = searchMock;
  if (category) return categories.find((item) => item.id === category) ?? null;
  const text = ` ${q.toLowerCase()} `;
  return (
    categories.find(
      (item) =>
        text.includes(item.label.toLowerCase()) ||
        item.keywords.some((keyword) => text.includes(keyword)),
    ) ?? null
  );
}

const SORTS = {
  best: () => 0, // catalog order is the best-match order
  nearest: (a, b) => a.distanceKm - b.distanceKm,
  rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
  price: (a, b) => a.priceFrom - b.priceFrom,
};

function applyFilters(providers, filters) {
  const list = (value) => (value ? value.split(',') : []);
  const types = list(filters.type);
  const checks = list(filters.verify).filter((value) => value !== 'verified');
  return providers.filter(
    (provider) =>
      (!types.length || types.includes(provider.kind)) &&
      (!filters.verify || provider.verified) &&
      checks.every((check) => provider.verifications.includes(check)) &&
      (!filters.rating || provider.rating >= Number(filters.rating)) &&
      (!filters.min || provider.priceFrom >= Number(filters.min)) &&
      (!filters.max || provider.priceFrom <= Number(filters.max)) &&
      (!filters.when || provider.availability[filters.when]) &&
      // Distances are compared in whole km, like the filter chips (5.2 km counts as 5 km).
      (!filters.distance || Math.round(provider.distanceKm) <= Number(filters.distance)),
  );
}

export async function getDiscover() {
  if (USE_MOCKS) {
    const { location, popularCategories, nearbyIds } = searchMock;
    const nearby = nearbyIds.map((id) =>
      toProviderSummary(allMockProviders().find((provider) => provider.id === id)),
    );
    return mockResponse({ location, popularCategories, nearby, recentSearches: recentSearches() });
  }

  const [categories, nearby, recent] = await Promise.all([
    getApiCategories(),
    api.get('/discovery/search', { params: { limit: 6 } }).then(({ data }) => data),
    api.get('/discovery/recent-searches').then(({ data }) => data),
  ]);
  const hidden = hiddenSearches();
  return {
    location: nearby.origin?.area ?? '',
    popularCategories: categories.slice(0, 8).map((item) => ({ id: item.slug, label: item.name })),
    nearby: nearby.results.map(providerFromApi),
    recentSearches: recent
      .map((item) => {
        const what = item.query ?? item.categoryName ?? '';
        return { label: item.area ? `${what} · ${item.area}` : what, query: what };
      })
      .filter((item) => item.query && !hidden.includes(item.query))
      .slice(0, MAX_RECENT),
  };
}

// The API can only clear every recent search, so single ones are hidden on this device.
const HIDDEN_KEY = 'askmico_hidden_searches';
const hiddenSearches = () => JSON.parse(localStorage.getItem(HIDDEN_KEY) ?? '[]');

/** Remove one of the customer's recent searches (×). */
export async function removeRecentSearch(query) {
  if (USE_MOCKS) {
    setMockState({ recentSearches: recentSearches().filter((item) => item.query !== query) });
    return mockResponse({ removed: query }, 150);
  }

  localStorage.setItem(HIDDEN_KEY, JSON.stringify([query, ...hiddenSearches()].slice(0, 50)));
  return { removed: query };
}

/** `search` holds the /search params to open. */
export async function getCategoryDirectory() {
  if (USE_MOCKS) {
    const { featured, categories } = searchMock;
    return mockResponse(
      withMockImages({
        featured,
        categories: categories.map(({ id, label, services }) => ({ id, label, services })),
      }),
    );
  }

  const categories = await getApiCategories();
  return withMockImages({
    featured: searchMock.featured,
    categories: categories.map((item) => ({
      id: item.slug,
      label: item.name,
      services: item.services.map((service) => service.name),
    })),
  });
}

const WHEN = {
  today: 'today',
  weekend: 'this_weekend',
  week: 'next_7_days',
  emergency: 'emergency',
};

/** Our category id (from links made before the catalog loaded) → the API's slug and name. */
async function liveCategory(id) {
  if (!id) return null;
  const categories = await getApiCategories();
  const local = searchMock.categories.find((item) => item.id === id);
  const found =
    categories.find((item) => item.slug === id) ??
    (local && categories.find((item) => item.slug === slugify(local.label)));
  if (!found) return null;
  return {
    id: found.slug,
    label: found.name,
    noun: local?.noun ?? `${found.name.toLowerCase()} providers`,
  };
}

/** Params are the URL strings; at most RESULT_LIMIT providers. */
export async function searchProviders(params) {
  if (USE_MOCKS) {
    const category = matchCategory(params);
    const q = params.q?.trim().toLowerCase();
    if (q) rememberSearch(params.q.trim());

    const matches = allMockProviders().filter((provider) =>
      category
        ? provider.category === category.id
        : !q || `${provider.name} ${provider.trade}`.toLowerCase().includes(q),
    );
    const providers = applyFilters(matches, params)
      .sort(SORTS[params.sort] ?? SORTS.best)
      .slice(0, RESULT_LIMIT)
      .map(toProviderSummary);

    return mockResponse({
      location: searchMock.location,
      category: category && { id: category.id, label: category.label, noun: category.noun },
      providers,
    });
  }

  const list = (value) => (value ? value.split(',') : []);
  const category = await liveCategory(params.category);
  const { data } = await api.get('/discovery/search', {
    params: {
      q: params.q?.trim() || undefined,
      category: category?.id,
      providerType: list(params.type).map(providerTypeToApi),
      verifiedOnly: list(params.verify).includes('verified') ? 'true' : undefined,
      minRating: params.rating || undefined,
      // The URL keeps kobo; the API filters starting prices in naira.
      minPrice: params.min ? Math.floor(Number(params.min) / 100) : undefined,
      maxPrice: params.max ? Math.ceil(Number(params.max) / 100) : undefined,
      availability: WHEN[params.when],
      distanceKm: params.distance || undefined,
      limit: RESULT_LIMIT,
    },
  });
  const providers = data.results
    .map(providerFromApi)
    .filter(
      (provider) => !list(params.verify).includes('id') || provider.verifications.includes('id'),
    )
    .sort(SORTS[params.sort] ?? SORTS.best);
  return { location: data.origin?.area ?? '', category, providers };
}

/** Always mock (no endpoint): it hears the example sentence. */
export async function transcribeVoiceSearch() {
  // No transcription endpoint yet: always mocked.
  return mockResponse(searchMock.voiceResult, 1200);
}
