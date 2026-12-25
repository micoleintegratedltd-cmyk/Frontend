import { api, isMocked, mockError, mockResponse } from './api';
import {
  addressFromApi,
  addressToApi,
  loadCustomerProfile,
  saveCustomerSection,
} from './adapters/customer';
import { setupFromApi } from './dashboardService';
import accountMock from '@/mocks/account.json';
import { mockAddresses } from '@/mocks/addressStore';
import { mockPhone, mockSetup } from '@/mocks/setupStore';
import { withMockImages } from '@/mocks/mockImages';
import { getMockState, setMockState } from '@/mocks/mockState';
import onboardingMock from '@/mocks/onboarding.json';
import { mockSavedIds } from '@/mocks/providerCatalog';
import { allMockProjects } from '@/mocks/projectStore';
import { ADDRESS_LABELS } from '@/constants/addresses';
import { cityName } from '@/constants/nigeria';
import { isOpenProject } from '@/constants/projectStatus';

/** Settings use the onboarding shapes. Mock changes are kept under `account`. */
const USE_MOCKS = isMocked('account');
const SECTIONS = ['profile', 'preferences', 'notifications', 'security'];
const { draft, options } = withMockImages(onboardingMock);

function mockSettings() {
  const saved = getMockState().account ?? {};
  return {
    ...Object.fromEntries(SECTIONS.map((section) => [section, draft[section]])),
    ...saved,
    addresses: mockAddresses(),
  };
}

const saveMockSettings = (changes) =>
  setMockState({ account: { ...getMockState().account, ...changes } });

const labelOf = (list, value) => list.find((item) => item.value === value);

/** ["In-app", "email", "SMS"] → "In-app, email and SMS" */
function listText(items) {
  if (items.length < 2) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}

const CHANNELS = { inApp: 'In-app', email: 'email', sms: 'SMS', whatsapp: 'WhatsApp' };

function summaryOf(settings, { categories, paymentMethod, savedProviders, openProjects }) {
  const home = settings.addresses.find((address) => address.default) ?? settings.addresses[0];
  const channels = Object.keys(CHANNELS).filter((key) => settings.notifications[key]);
  const { twoStep, loginAlerts } = settings.security ?? {};
  return {
    address: home
      ? `${home.label} · ${cityName(home.state, home.city)}${home.default ? ' (default)' : ''}`
      : 'Add an address',
    services:
      settings.preferences.categories
        .map((value) => labelOf(categories.categories, value))
        .filter(Boolean)
        .map((category) => category.short ?? category.label)
        .join(', ') || 'No categories chosen',
    notifications: channels.length
      ? `${listText(channels.map((key) => CHANNELS[key]))} on`
      : 'All notifications off',
    paymentMethod,
    security: `2-step verification ${twoStep ? 'on' : 'off'} · Login alerts ${loginAlerts ? 'on' : 'off'}`,
    savedProviders,
    openProjects,
  };
}

const mockSummary = (settings) =>
  summaryOf(settings, {
    categories: options,
    paymentMethod: `${accountMock.paymentMethod.brand} •••• ${accountMock.paymentMethod.last4}`,
    savedProviders: (getMockState().savedProviders ?? mockSavedIds).length,
    openProjects: allMockProjects().filter(isOpenProject).length,
  });

export async function getAccount() {
  if (USE_MOCKS) {
    const settings = mockSettings();
    const phone = mockPhone();
    return mockResponse({
      user: {
        ...accountMock.user,
        phoneMasked: phone.masked,
        verified: phone.verified,
        name: settings.profile.fullName,
        photoUrl: settings.profile.photoUrl,
      },
      summary: mockSummary(settings),
    });
  }

  const [{ account, options: liveOptions, settings }, saved, projects] = await Promise.all([
    loadCustomerProfile(),
    api.get('/discovery/saved').then(({ data }) => data.total),
    api.get('/projects', { params: { tab: 'active' } }).then(({ data }) => data.length),
  ]);
  return {
    user: {
      name: account.fullName,
      photoUrl: account.photoUrl,
      email: account.email,
      phoneMasked: account.phone,
      memberSince: account.memberSince,
      verified: account.phoneVerified,
    },
    summary: summaryOf(settings, {
      categories: liveOptions,
      paymentMethod: 'Card or bank transfer at checkout',
      savedProviders: saved,
      openProjects: projects,
    }),
  };
}

/** `phone.number` prefills the verify form. */
export async function getAccountSettings() {
  if (USE_MOCKS) {
    const phone = mockPhone();
    const settings = mockSettings();
    return mockResponse(
      {
        settings: {
          ...settings,
          security: { appEnabled: settings.security.twoStep === 'app', ...settings.security },
        },
        options,
        phoneMasked: phone.masked,
        phone: { masked: phone.masked, number: '', verified: phone.verified },
        addressLabels: ADDRESS_LABELS,
      },
      250,
    );
  }

  const [{ account, options: liveOptions, settings }, me] = await Promise.all([
    loadCustomerProfile(),
    api.get('/auth/me').then(({ data }) => data),
  ]);
  const { location: _location, ...rest } = settings;
  return {
    settings: rest,
    options: liveOptions,
    phoneMasked: account.phone,
    phone: { masked: account.phone, number: me.phone ?? '', verified: me.phoneVerified },
    addressLabels: ADDRESS_LABELS,
  };
}

/** Steps "location" and "phone" have a fix on Review. */
export async function getSetupStatus() {
  if (USE_MOCKS) {
    const phone = mockPhone();
    return mockResponse({ ...mockSetup(), phone: { ...phone, number: '' } }, 300);
  }

  const [setup, me] = await Promise.all([
    api.get('/customers/me/setup').then(({ data }) => data),
    api.get('/auth/me').then(({ data }) => data),
  ]);
  return {
    ...setupFromApi(setup),
    phone: { masked: me.phone ?? '', number: me.phone ?? '', verified: me.phoneVerified },
  };
}

/** Save one section: "profile" | "preferences" | "notifications" | "security". */
export async function updateAccountSettings({ section, values }) {
  if (USE_MOCKS) {
    if (section === 'security' && values.twoStep === 'app' && !values.appEnabled) {
      const error = new Error(
        'Finish setting up the authenticator app: scan the code and enter its 6 digits.',
      );
      error.section = 'twoStep';
      return Promise.reject(error);
    }
    // Never keep the security answer in browser storage.
    const stored = section === 'security' ? { ...values, answer: '' } : values;
    saveMockSettings({ [section]: stored });
    return mockResponse({ section, saved: true }, 600);
  }

  return saveCustomerSection(section, values);
}

function saveMockAddresses(addresses) {
  // There is always exactly one default address.
  const fixed = addresses.some((address) => address.default)
    ? addresses
    : addresses.map((address, index) => ({ ...address, default: index === 0 }));
  saveMockSettings({ addresses: fixed });
  return fixed;
}

/** Add an address (no id) or change one. Making it the default unsets the others. */
export async function saveAddress(address) {
  if (USE_MOCKS) {
    const { addresses } = mockSettings();
    const saved = { ...address, id: address.id ?? `address-${Date.now()}` };
    const exists = addresses.some((item) => item.id === saved.id);
    const next = (exists ? addresses : [...addresses, saved])
      .map((item) => (item.id === saved.id ? saved : item))
      .map((item) => (saved.default && item.id !== saved.id ? { ...item, default: false } : item));
    saveMockAddresses(next);
    return mockResponse(saved, 500);
  }

  const body = addressToApi(address);
  const { data } = address.id
    ? await api.patch(`/customers/me/addresses/${address.id}`, body)
    : await api.post('/customers/me/addresses', body);
  return addressFromApi(data);
}

/** Remove an address. The default can't be removed while it's the only one. */
export async function deleteAddress({ id }) {
  if (USE_MOCKS) {
    const { addresses } = mockSettings();
    if (addresses.length === 1) {
      return mockError('Keep at least one address so providers know where to come.');
    }
    saveMockAddresses(addresses.filter((address) => address.id !== id));
    return mockResponse(null, 300);
  }

  await api.delete(`/customers/me/addresses/${id}`);
  return null;
}

/** Make an address the default for new projects. */
export async function setDefaultAddress({ id }) {
  if (USE_MOCKS) {
    const { addresses } = mockSettings();
    saveMockAddresses(addresses.map((address) => ({ ...address, default: address.id === id })));
    return mockResponse(null, 300);
  }

  await api.put(`/customers/me/addresses/${id}/default`);
  return null;
}
