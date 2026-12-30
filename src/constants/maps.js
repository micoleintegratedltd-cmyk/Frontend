/** Google Maps settings. With no API key the app shows a map placeholder instead. */
export const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '';

/** Advanced markers need a map ID; Google's demo ID works until a real one is set. */
export const GOOGLE_MAPS_MAP_ID = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID || 'DEMO_MAP_ID';

/** Lagos, used before the customer has chosen an address. */
export const DEFAULT_MAP_CENTER = { lat: 6.5244, lng: 3.3792 };

/** True when a real Google Map can be shown. */
export const HAS_GOOGLE_MAPS = Boolean(GOOGLE_MAPS_API_KEY);
