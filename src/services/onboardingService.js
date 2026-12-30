import { api, isMocked, mockResponse, uploadFile } from './api';
import { loadCustomerProfile, saveCustomerSection, saveProfilePhoto } from './adapters/customer';
import { acceptLegalDocuments, getLegalStatus } from './legalService';
import onboardingMock from '@/mocks/onboarding.json';
import { withMockImages } from '@/mocks/mockImages';
import { setMockState } from '@/mocks/mockState';

const USE_MOCKS = isMocked('onboarding');

export { EMPTY_SECURITY } from './adapters/security';

export async function getOnboarding() {
  if (USE_MOCKS) return mockResponse(withMockImages(onboardingMock));

  const [{ account, options, settings }, terms] = await Promise.all([
    loadCustomerProfile(),
    getLegalStatus(),
  ]);
  const { addresses: _addresses, ...draft } = settings;
  return {
    user: { firstName: account.fullName.split(' ')[0], phoneMasked: account.phone },
    draft: {
      ...draft,
      terms: {
        opened: {},
        termsPrivacy: terms.termsPrivacy,
        escrow: terms.escrow,
        marketing: terms.marketingOptIn,
      },
    },
    options,
  };
}

export async function saveOnboardingStep(step, answers) {
  if (USE_MOCKS) return mockResponse({ step, saved: true });

  // "draft" (Save & exit): every step is already saved on Continue.
  if (step === 'draft') return { step, saved: true };
  if (step === 'terms') {
    await acceptLegalDocuments({ opened: answers.opened, marketingOptIn: answers.marketing });
    return { step, saved: true };
  }
  return saveCustomerSection(step, answers);
}

/** Upload a profile photo. Returns { photoUrl }. */
export async function uploadProfilePhoto(file) {
  if (USE_MOCKS) return mockResponse({ photoUrl: URL.createObjectURL(file) }, 600);

  return saveProfilePhoto(uploadFile, file);
}

/** `security: null` (Skip) leaves two-step as it is. */
export async function completeOnboarding(answers) {
  if (USE_MOCKS) {
    setMockState({ setupComplete: true });
    return mockResponse({ completed: true }, 600);
  }

  if (answers.security) await saveCustomerSection('security', answers.security);
  await api.post('/customers/me/onboarding/complete');
  return { completed: true };
}
