import { DEFAULT_FILTERS, FILTER_GROUPS } from '@/constants/searchFilters';
import { ROUTES } from '@/routes/paths';
import { formatCurrency } from './format';

/** Every filter key kept in the /search URL (besides q, category and sort). */
export const FILTER_KEYS = ['type', 'verify', 'rating', 'min', 'max', 'when', 'distance'];

/** Adds the default filters unless `filters` is given. */
export function searchUrl({ q, category, ...filters } = {}) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (category) params.set('category', category);
  const values = { ...DEFAULT_FILTERS, ...filters };
  FILTER_KEYS.forEach((key) => values[key] && params.set(key, values[key]));
  return `${ROUTES.search}?${params}`;
}

const optionsFor = (key) => FILTER_GROUPS.find((group) => group.key === key)?.options;

/** Values that aren’t real options are dropped, so an edited link can’t break the page. */
export function readFilters(params) {
  const read = (key) => {
    const value = params.get(key) ?? '';
    const options = optionsFor(key);
    if (!options) return /^\d+$/.test(value) ? value : '';
    return value
      .split(',')
      .filter((item) => options.some((option) => option.value === item))
      .join(',');
  };
  return Object.fromEntries(FILTER_KEYS.map((key) => [key, read(key)]));
}

/** Write `filters` into a copy of `params`, dropping empty values. */
export function writeFilters(params, filters) {
  const next = new URLSearchParams(params);
  FILTER_KEYS.forEach((key) => (filters[key] ? next.set(key, filters[key]) : next.delete(key)));
  return next;
}

const labelFor = (key, value) => optionsFor(key).find((option) => option.value === value)?.label;

/** Short labels for the active filters (pills): ["Verified only", "Within 5 km"]. */
export function filterSummary(filters) {
  const pills = [];
  const list = (value) => (value ? value.split(',') : []);
  list(filters.type).forEach((value) => pills.push(labelFor('type', value)));
  list(filters.verify).forEach((value) => pills.push(labelFor('verify', value)));
  if (filters.rating) pills.push(`${filters.rating}+ stars`);
  if (filters.min && filters.max)
    pills.push(`${formatCurrency(filters.min)}–${formatCurrency(filters.max)}`);
  else if (filters.min) pills.push(`From ${formatCurrency(filters.min)}`);
  else if (filters.max) pills.push(`Up to ${formatCurrency(filters.max)}`);
  if (filters.when) pills.push(labelFor('when', filters.when));
  if (filters.distance) pills.push(`Within ${filters.distance} km`);
  return pills.filter(Boolean);
}

const RESULTS_KEY = 'askmico_last_results';

/** Remember the results page, so provider screens can link "Back to results". */
export function rememberResults(url) {
  sessionStorage.setItem(RESULTS_KEY, url);
}

export function lastResultsUrl() {
  return sessionStorage.getItem(RESULTS_KEY) ?? searchUrl();
}
