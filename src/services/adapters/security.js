import { api } from '../api';
import onboardingMock from '@/mocks/onboarding.json';

const { securityQuestions } = onboardingMock.options;

export const EMPTY_SECURITY = {
  twoStep: '',
  appEnabled: false,
  question: '',
  answer: '',
  loginAlerts: true,
};

/** `twoStep` is GET /auth/two-step; null (it didn't load) gives EMPTY_SECURITY. */
export function securityFromApi(twoStep) {
  if (!twoStep) return { ...EMPTY_SECURITY };
  const question = securityQuestions.find(
    (item) => item.label === twoStep.securityQuestion?.question,
  );
  let method = '';
  if (twoStep.sms?.enabled) method = 'sms';
  else if (twoStep.authenticatorApp?.enabled) method = 'app';
  return {
    twoStep: method,
    appEnabled: Boolean(twoStep.authenticatorApp?.enabled),
    question: question?.value ?? '',
    answer: '',
    loginAlerts: twoStep.loginAlerts ?? true,
  };
}

/** Runs one part of the save; a failure says which section it belongs to (`error.section`). */
async function securityStep(section, request) {
  try {
    await request();
  } catch (error) {
    error.section = section;
    throw error;
  }
}

/** The current two-step settings, or {} when they can't be loaded (each part is then saved). */
async function currentTwoStep() {
  try {
    return (await api.get('/auth/two-step')).data ?? {};
  } catch (error) {
    console.error(error);
    return {};
  }
}

/** Null `values` (two-step skipped) saves nothing. */
export async function saveSecurity(values) {
  if (!values) return;
  const current = await currentTwoStep();
  const appOn = current.authenticatorApp?.enabled ?? Boolean(values.appEnabled);
  const smsOn = current.sms?.enabled;
  await securityStep('twoStep', async () => {
    if (values.twoStep === 'app' && !appOn) {
      throw new Error(
        'Finish setting up the authenticator app: scan the code and enter its 6 digits.',
      );
    }
    // One preferred method: the authenticator app turns SMS codes off.
    if (smsOn === undefined || (values.twoStep === 'sms') !== smsOn) {
      await api.put('/auth/two-step/sms', { enabled: values.twoStep === 'sms' });
    }
  });
  if (values.question && values.answer) {
    const question = securityQuestions.find((item) => item.value === values.question);
    await securityStep('question', () =>
      api.put('/auth/two-step/security-question', {
        question: question?.label ?? values.question,
        answer: values.answer,
      }),
    );
  }
  if (values.loginAlerts !== current.loginAlerts) {
    await securityStep('loginAlerts', () =>
      api.put('/auth/two-step/login-alerts', { enabled: Boolean(values.loginAlerts) }),
    );
  }
}
