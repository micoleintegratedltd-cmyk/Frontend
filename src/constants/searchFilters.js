/** Provider type id → label ("Plumber · Individual artisan"). */
export const PROVIDER_KINDS = {
  artisan: 'Individual artisan',
  'sole-business': 'Sole business',
  agency: 'Agency',
};

/** One URL parameter per group (`multi`: comma-separated); empty means no filter. */
export const FILTER_GROUPS = [
  {
    key: 'type',
    title: 'Provider type',
    multi: true,
    options: Object.entries(PROVIDER_KINDS).map(([value, label]) => ({ value, label })),
  },
  {
    key: 'verify',
    title: 'Verification status',
    multi: true,
    options: [
      { value: 'verified', label: 'Verified only' },
      { value: 'id', label: 'ID verified' },
      { value: 'cac', label: 'CAC registered' },
      { value: 'background', label: 'Background checked' },
    ],
  },
  {
    key: 'rating',
    title: 'Minimum rating',
    options: [
      { value: '', label: 'Any' },
      { value: '3.5', label: '3.5+' },
      { value: '4.0', label: '4.0+' },
      { value: '4.5', label: '4.5+' },
      { value: '4.8', label: '4.8+' },
    ],
  },
  { key: 'price', title: 'Price range' },
  {
    key: 'when',
    title: 'Availability',
    options: [
      { value: '', label: 'Any time' },
      { value: 'today', label: 'Today' },
      { value: 'weekend', label: 'This weekend' },
      { value: 'week', label: 'Next 7 days' },
      { value: 'emergency', label: 'Emergency (under 2 hrs)' },
    ],
  },
  {
    key: 'distance',
    title: 'Distance',
    options: [
      { value: '1', label: '1 km' },
      { value: '3', label: '3 km' },
      { value: '5', label: '5 km' },
      { value: '10', label: '10 km' },
      { value: '', label: 'Anywhere in Lagos' },
    ],
  },
];

export const SORT_OPTIONS = [
  { value: 'best', label: 'Best match' },
  { value: 'nearest', label: 'Nearest' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'price', label: 'Lowest price' },
];

/** Filters every new search starts with (shows "Verified only" and "Within 5 km"). */
export const DEFAULT_FILTERS = { verify: 'verified', distance: '5' };

/** Search results show at most this many providers. */
export const RESULT_LIMIT = 4;
