import { generatePath } from 'react-router';
import { ROUTES } from '@/routes/paths';

/** Account settings: "profile" | "preferences" | "notifications" | "security". */
export const accountUrl = (section) => generatePath(ROUTES.accountSettings, { section });

/** Edit one saved address; leave out `id` to add a new one. */
export const addressUrl = (id) =>
  id ? generatePath(ROUTES.accountAddress, { addressId: id }) : ROUTES.accountAddressNew;
