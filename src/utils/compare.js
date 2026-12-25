import { ROUTES } from '@/routes/paths';

/** Compare shows at most this many providers side by side. */
export const COMPARE_LIMIT = 4;

export function compareUrl(ids) {
  return `${ROUTES.providerCompare}?ids=${ids.slice(0, COMPARE_LIMIT).map(encodeURIComponent).join(',')}`;
}
