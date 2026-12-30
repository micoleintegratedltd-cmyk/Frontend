import { citiesOf, stateFromName } from '@/constants/nigeria';

const normalise = (text) =>
  text
    .toLowerCase()
    .replace(/\bphase ii\b/, 'phase 2')
    .replace(/\bphase i\b/, 'phase 1')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

// Most specific first: an estate or neighbourhood ("Lekki Phase 1") before the town and the LGA.
const AREA_TYPES = [
  'neighborhood',
  'sublocality_level_1',
  'sublocality',
  'locality',
  'administrative_area_level_3',
  'administrative_area_level_2',
];

/** The city is the first area in our list for the state, else Google’s most specific. */
export function addressFromGoogle(components = []) {
  const parts = components.map((part) => ({
    name: part.long_name ?? part.longText ?? '',
    types: part.types ?? [],
  }));
  const find = (type) => parts.find((part) => part.types.includes(type))?.name ?? '';
  const state = stateFromName(find('administrative_area_level_1'));
  const areas = AREA_TYPES.map(find).filter(Boolean);
  const known = citiesOf(state);
  const city =
    areas.map((area) => known.find((name) => normalise(name) === normalise(area))).find(Boolean) ??
    areas[0] ??
    '';
  const street =
    [find('street_number'), find('route')].filter(Boolean).join(' ') ||
    find('premise') ||
    find('point_of_interest');
  return { state, city, address: street };
}
