import { skipSunday, withMockDates } from './mockDates';
import { withMockImages } from './mockImages';
import providersJson from './providers.json';
import { PROVIDER_KINDS } from '@/constants/searchFilters';

const catalog = withMockImages(withMockDates(providersJson));

export const mockProviders = catalog.providers.map((provider) => ({
  ...provider,
  type: PROVIDER_KINDS[provider.kind],
  nextAvailable: skipSunday(provider.nextAvailable),
}));

// by provider id
export const mockReviews = catalog.reviews;
export const mockProfileDefaults = catalog.profileDefaults;
export const mockSavedIds = catalog.savedIds;
export const mockBookingTriggers = catalog.bookingTriggers;

export function allMockProviders() {
  return mockProviders;
}

export function findMockProvider(id) {
  return allMockProviders().find((provider) => provider.id === id) ?? null;
}

/** The fields a provider card needs. */
export function toProviderSummary(provider) {
  const {
    id,
    name,
    image,
    verified,
    trade,
    type,
    rating,
    reviewCount,
    distanceKm,
    priceFrom,
    tag,
  } = provider;
  return {
    id,
    name,
    image,
    verified,
    trade,
    type,
    rating,
    reviewCount,
    distanceKm,
    priceFrom,
    tag,
  };
}
