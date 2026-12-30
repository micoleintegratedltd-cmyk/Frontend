import { api } from '../api';
import { PROVIDER_KINDS } from '@/constants/searchFilters';

let categories = null;

// Loaded once: [{ id, slug, name, description, services }].
export function getApiCategories() {
  categories ??= api
    .get('/catalog/categories')
    .then(({ data }) => data)
    .catch((error) => {
      categories = null;
      throw error;
    });
  return categories;
}

export async function categoryIdOf(slug) {
  const list = await getApiCategories();
  return list.find((category) => category.slug === slug)?.id ?? null;
}

export const slugify = (text = '') =>
  text
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// Our state values are slugs ("lagos", "abuja"); the API uses names ("Lagos", "FCT").
export const stateToApi = (value) =>
  value === 'abuja'
    ? 'FCT'
    : value
        .split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
export const stateFromApi = (name) => (name === 'FCT' ? 'abuja' : slugify(name));

export const coordsFromApi = (point) =>
  point ? { lat: point.latitude, lng: point.longitude } : null;
export const coordsToApi = (coords) =>
  coords ? { latitude: coords.lat, longitude: coords.lng } : null;

// The API's startingPrice is naira; the app works in kobo.
export const nairaToKobo = (naira) => (naira == null ? null : Math.round(naira * 100));

export const PROVIDER_TYPES = {
  individual_artisan: 'artisan',
  sole_business: 'sole-business',
  agency: 'agency',
};
export const providerTypeToApi = (value) =>
  Object.keys(PROVIDER_TYPES).find((key) => PROVIDER_TYPES[key] === value) ?? value;

const DAYS = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' };

export const initialsOf = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');

const clock = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  return `${hours % 12 || 12}${minutes ? `:${String(minutes).padStart(2, '0')}` : ''} ${suffix}`;
};

function hoursText(workingHours = []) {
  if (!workingHours.length) return '';
  const first = workingHours[0];
  const last = workingHours.at(-1);
  const days = workingHours.length > 1 ? `${DAYS[first.day]}–${DAYS[last.day]}` : DAYS[first.day];
  return `${days}, ${clock(first.opens)} – ${clock(first.closes)}`;
}

function tagOf(next) {
  if (!next?.at) return null;
  if (next.openNow) return { label: 'Available today', tone: 'success' };
  const days = Math.round((new Date(next.at) - new Date().setHours(0, 0, 0, 0)) / 86400000);
  if (days <= 0) return { label: 'Available today', tone: 'success' };
  if (days === 1) return { label: 'Available tomorrow', tone: 'primary' };
  return null;
}

/** Fields the API doesn’t send are left empty rather than invented. */
export function providerFromApi(provider) {
  const kind = PROVIDER_TYPES[provider.providerType] ?? 'artisan';
  const trust = provider.trust ?? {};
  const availability = provider.availability ?? {};
  const next = availability.nextAvailable ?? provider.nextAvailable;
  const responseRate = provider.responseRate ?? trust.responseRate;
  return {
    id: provider.id,
    name: provider.name,
    shortName: provider.name.split(' ')[0],
    image: provider.photoUrl,
    initials: initialsOf(provider.name),
    verified: provider.verified,
    verifications: provider.idVerified ? ['id'] : [],
    verificationLabel: provider.verified
      ? 'Verified'
      : provider.idVerified
        ? 'ID verified'
        : 'Not verified yet',
    profileVerification: provider.idVerified ? 'ID verified' : 'Not verified yet',
    trade: provider.trade,
    category: provider.category,
    kind,
    type: PROVIDER_KINDS[kind],
    rating: provider.rating,
    reviewCount: provider.reviewCount,
    jobs: provider.completedJobs ?? trust.completedJobs ?? 0,
    distanceKm: provider.distanceKm,
    priceFrom: nairaToKobo(provider.startingPrice),
    responseRate,
    repliesIn: provider.responseMinutes ? `~${provider.responseMinutes} min` : null,
    memberSince: trust.memberSince
      ? new Date(trust.memberSince).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
      : null,
    areas: (availability.serviceAreas ?? [provider.area]).slice(0, 2).join(' & '),
    serviceArea: (availability.serviceAreas ?? [provider.area]).join(', '),
    experienceYears: provider.yearsOfExperience ?? null,
    hours: hoursText(availability.workingHours),
    nextAvailable: next?.at ?? null,
    payment: provider.payment === 'escrow' ? 'Escrow' : 'Escrow or direct',
    tag: tagOf(next),
    about: provider.bio ?? '',
    services: (provider.services ?? []).map((service) =>
      typeof service === 'string' ? { name: service, priceFrom: null } : service,
    ),
    portfolio: (provider.portfolio ?? []).map((item) => item.url ?? item),
    portfolioCount: provider.portfolio?.length ?? 0,
    saved: provider.saved ?? false,
    contactPhone: provider.contact?.phone ?? null,
  };
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'} ago`;

/** "Today", "2 days ago", "3 weeks ago", "1 month ago" (reviews). */
export function agoText(value) {
  const days = Math.max(0, Math.floor((Date.now() - new Date(value)) / 86400000));
  if (days === 0) return 'Today';
  if (days < 7) return plural(days, 'day');
  if (days < 30) return plural(Math.floor(days / 7), 'week');
  if (days < 365) return plural(Math.floor(days / 30), 'month');
  return plural(Math.floor(days / 365), 'year');
}

export const daysSince = (value) =>
  Math.max(0, Math.floor((Date.now() - new Date(value)) / 86400000));

/** API review → { id, author, stars, ago, daysAgo, text, short, photos }. */
export function reviewFromApi(review) {
  const text = review.text ?? '';
  return {
    id: review.id,
    author: review.author.name,
    stars: review.overall,
    ago: agoText(review.createdAt),
    daysAgo: daysSince(review.createdAt),
    text,
    short: text.length > 90 ? `${text.slice(0, 87)}…` : text,
    photos: review.photos ?? [],
  };
}
