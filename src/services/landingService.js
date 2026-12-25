import { isMocked, mockResponse } from './api';
import { getApiCategories, slugify } from './adapters/shared';
import landingMock from '@/mocks/landing.json';
import { withMockImages } from '@/mocks/mockImages';

const mock = withMockImages(landingMock);
// Only the categories are on the API; the rest of the landing content is always mocked.
const CATEGORIES_MOCKED = isMocked('landing');

// The API has no category pictures or groups yet, so they come from the mock.
async function liveCategories() {
  const categories = await getApiCategories();
  return categories.map((category) => {
    const local =
      mock.categories.find((item) => item.id === category.slug) ??
      mock.categories.find((item) => slugify(item.name) === category.slug);
    return {
      id: category.slug,
      name: category.name,
      group: local?.group ?? 'other',
      providerCount: '',
      image: local?.image ?? null,
      services: category.services.map((service) => service.name),
    };
  });
}
const pick = (list, ids) => ids.map((id) => list.find((item) => item.id === id));

export async function getHomeContent() {
  return mockResponse({
    ...mock.home,
    categories: pick(mock.categories, mock.homeCategoryIds),
    providers: pick(mock.providers, mock.homeProviderIds).map((provider) => ({
      ...provider,
      type: provider.shortType,
      tag: null,
    })),
  });
}

export async function getCategories({ group = 'all', query = '' } = {}) {
  const all = CATEGORIES_MOCKED ? mock.categories : await liveCategories();
  const term = query.trim().toLowerCase();
  let categories;
  if (term) {
    categories = all.filter((category) =>
      [category.name, ...category.services].some((text) => text.toLowerCase().includes(term)),
    );
  } else if (group === 'all') {
    categories = CATEGORIES_MOCKED ? pick(all, mock.exploreCategoryIds) : all;
  } else {
    categories = all.filter((category) => category.group === group);
  }
  return mockResponse({ groups: mock.categoryGroups, categories }, CATEGORIES_MOCKED ? 250 : 0);
}

export async function getFeaturedProviders({
  kind = 'all',
  verifiedOnly = false,
  availableToday = false,
} = {}) {
  const providers = mock.providers.filter(
    (provider) =>
      (kind === 'all' || provider.kind === kind) &&
      (!verifiedOnly || provider.verified) &&
      (!availableToday || provider.availableToday),
  );
  return mockResponse({ area: mock.featuredArea, providers }, 250);
}

export async function getWhatsAppPreview() {
  return mockResponse(mock.whatsappPreview, 150);
}
