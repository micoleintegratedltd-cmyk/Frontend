import { api } from '../api';
import { saveSecurity, securityFromApi } from './security';
import { cityName } from '@/constants/nigeria';
import onboardingMock from '@/mocks/onboarding.json';
import {
  coordsFromApi,
  coordsToApi,
  getApiCategories,
  providerTypeToApi,
  PROVIDER_TYPES,
  stateFromApi,
  stateToApi,
} from './shared';

const BUDGETS = {
  'under-20k': 'under_20k',
  '20k-50k': 'from_20k_to_50k',
  '50k-150k': 'from_50k_to_150k',
  '150k-500k': 'from_150k_to_500k',
  'above-500k': 'above_500k',
};
const budgetFromApi = (band) => Object.keys(BUDGETS).find((key) => BUDGETS[key] === band) ?? '';

const genderToApi = (gender) => (gender === 'other' ? 'prefer_not_to_say' : gender || null);
const genderFromApi = (gender) =>
  gender === 'prefer_not_to_say' || gender === 'other' ? 'other' : (gender ?? '');

// Reference lists (languages, budgets…) are the app's; states and cities are src/constants/nigeria.js;
// categories come from the API.
const reference = onboardingMock.options;

export async function customerOptions() {
  const categories = await getApiCategories();
  return {
    ...reference,
    categories: categories.map((category) => ({ value: category.slug, label: category.name })),
  };
}

export function addressFromApi(address) {
  return {
    id: address.id,
    label: address.label ?? 'Home',
    default: address.isDefault,
    state: stateFromApi(address.state),
    city: address.area,
    address: address.line,
    landmark: address.landmark ?? '',
    coords: coordsFromApi(address.coordinates),
  };
}

export const addressToApi = (address) => ({
  label: address.label || 'Home',
  state: stateToApi(address.state),
  area: cityName(address.state, address.city),
  line: address.address,
  landmark: address.landmark || null,
  coordinates: coordsToApi(address.coords),
  makeDefault: Boolean(address.default),
});

const profileFromApi = (profile) => ({
  photoUrl: profile.photoUrl,
  fullName: profile.fullName,
  dateOfBirth: profile.dateOfBirth ?? '',
  gender: genderFromApi(profile.gender),
  language: profile.preferredLanguage ?? '',
  otherLanguages: profile.otherLanguages ?? [],
});

const preferencesFromApi = (preferences) => ({
  categories: preferences.categories.map((category) => category.slug),
  providerTypes: preferences.providerTypes.map((type) => PROVIDER_TYPES[type]).filter(Boolean),
  budget: budgetFromApi(preferences.budgetBand),
});

const notificationsFromApi = (notifications) => ({
  inApp: notifications.inApp,
  email: notifications.email,
  sms: notifications.sms,
  whatsapp: notifications.whatsapp,
  quietFrom: notifications.quietHours?.enabled ? (notifications.quietHours.from ?? '') : '',
  quietTo: notifications.quietHours?.enabled ? (notifications.quietHours.to ?? '') : '',
});

/** Everything the onboarding and account settings screens show. */
export async function loadCustomerProfile() {
  const [profile, preferences, notifications, addresses, twoStep, account] = await Promise.all([
    api.get('/customers/me/profile'),
    api.get('/customers/me/preferences'),
    api.get('/customers/me/notifications'),
    api.get('/customers/me/addresses'),
    api.get('/auth/two-step').catch((error) => {
      console.error(error);
      return { data: null };
    }),
    api.get('/customers/me/account'),
  ]).then((responses) => responses.map((response) => response.data));

  const list = addresses.map(addressFromApi);
  const home = list.find((address) => address.default) ?? list[0];
  return {
    account,
    options: await customerOptions(),
    settings: {
      profile: profileFromApi(profile),
      preferences: preferencesFromApi(preferences),
      notifications: notificationsFromApi(notifications),
      security: securityFromApi(twoStep),
      addresses: list,
      location: home
        ? {
            id: home.id,
            state: home.state,
            city: home.city,
            address: home.address,
            landmark: home.landmark,
            coords: home.coords,
          }
        : { state: '', city: '', address: '', landmark: '', coords: null },
    },
  };
}

/** Saves one section: profile | preferences | notifications | security | location. */
export async function saveCustomerSection(section, values) {
  switch (section) {
    case 'profile':
      await api.patch('/customers/me/profile', {
        fullName: values.fullName,
        dateOfBirth: values.dateOfBirth || null,
        gender: genderToApi(values.gender),
        preferredLanguage: values.language || null,
        otherLanguages: values.otherLanguages ?? [],
      });
      break;
    case 'preferences': {
      const categories = await getApiCategories();
      await api.put('/customers/me/preferences', {
        categoryIds: categories
          .filter((category) => values.categories.includes(category.slug))
          .map((category) => category.id),
        providerTypes: values.providerTypes.map(providerTypeToApi),
        budgetBand: BUDGETS[values.budget] ?? null,
      });
      break;
    }
    case 'notifications': {
      const quiet = Boolean(values.quietFrom && values.quietTo);
      await api.put('/customers/me/notifications', {
        inApp: Boolean(values.inApp),
        email: Boolean(values.email),
        sms: Boolean(values.sms),
        whatsapp: Boolean(values.whatsapp),
        quietHours: {
          enabled: quiet,
          from: quiet ? values.quietFrom : null,
          to: quiet ? values.quietTo : null,
        },
      });
      break;
    }
    case 'security':
      await saveSecurity(values);
      break;
    case 'location': {
      const { label, ...body } = addressToApi({ ...values, default: true });
      if (values.id) await api.patch(`/customers/me/addresses/${values.id}`, body);
      else await api.post('/customers/me/addresses', { ...body, label });
      break;
    }
    default:
      break;
  }
  return { section, saved: true };
}

/** Profile photo: upload ticket → PUT to storage → attach. Returns { photoUrl }. */
export async function saveProfilePhoto(uploadFile, file) {
  const { key } = await uploadFile('/customers/me/profile/photo/upload', file);
  const { data } = await api.put('/customers/me/profile/photo', { key });
  return { photoUrl: data.photoUrl };
}
