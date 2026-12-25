import { api, isMocked, mockResponse, mockError } from './api';
import { getRoles, getToken, setRole, setSession, clearToken } from '@/utils/tokenStorage';
import authMock from '@/mocks/auth.json';
import { setMockState } from '@/mocks/mockState';
import { maskPhone, toNigerianPhone } from '@/utils/format';
import { acceptLegalDocuments } from './legalService';

const USE_MOCKS = isMocked('auth');

export const AUTH_IS_MOCKED = USE_MOCKS;
const { triggers } = authMock;

// Mock mode: the token in the reset link that would arrive by email.
export const MOCK_RESET_TOKEN = USE_MOCKS ? authMock.resetToken : null;
let mockAttemptsLeft = authMock.loginAttempts;

const isTrigger = (value, trigger) => value?.trim().toLowerCase() === trigger;

// Our "client" and "staff" are the API's "customer" and "agency_staff".
const API_ROLES = { client: 'customer', staff: 'agency_staff' };
const toApiRole = (role) => API_ROLES[role] ?? role;
const fromApiRole = (role) => Object.keys(API_ROLES).find((key) => API_ROLES[key] === role) ?? role;
const SIGNUP_ROLES = ['client', 'artisan', 'sme', 'agency', 'vendor'];

// API error codes → the codes our screens check.
const CODES = {
  invalid_credentials: 'INVALID_CREDENTIALS',
  account_locked: 'ACCOUNT_LOCKED',
  account_suspended: 'ACCOUNT_SUSPENDED',
  email_not_verified: 'EMAIL_NOT_VERIFIED',
  email_taken: 'EMAIL_TAKEN',
  incorrect_code: 'INVALID_CODE',
  code_expired: 'CODE_EXPIRED',
  login_challenge_expired: 'CHALLENGE_EXPIRED',
  reset_link_expired: 'TOKEN_EXPIRED',
  reset_link_invalid: 'TOKEN_EXPIRED',
  registration_expired: 'REGISTRATION_EXPIRED',
  role_not_held: 'NO_ROLE',
};

async function call(request) {
  try {
    const { data } = await request();
    return data;
  } catch (error) {
    if (error.code && CODES[error.code]) {
      error.data = { ...error.data, apiCode: error.code, code: CODES[error.code] };
    }
    throw error;
  }
}

function toUser(user, activeRole) {
  const [firstName = '', ...rest] = (user.fullName ?? '').trim().split(/\s+/);
  return {
    ...user,
    firstName,
    lastName: rest.join(' '),
    name: user.fullName,
    role: fromApiRole(activeRole ?? user.activeRole ?? user.roles?.[0]),
    roles: (user.roles ?? []).map(fromApiRole),
  };
}

function startSession({ session, user }) {
  const appUser = toUser(user, session.activeRole);
  setSession({
    token: session.accessToken,
    refreshToken: session.refreshToken,
    role: appUser.role,
    roles: appUser.roles,
  });
  return { user: appUser };
}

// Sign-up doesn't take every role (field verifier): it is added after verifying.
async function addSignupRole(user, role) {
  if (!role || SIGNUP_ROLES.includes(role) || user.roles.includes(role)) return user;
  try {
    const added = await call(() => api.post('/auth/roles', { role: toApiRole(role) }));
    const roles = added.roles.map(fromApiRole);
    if (fromApiRole(added.activeRole) !== role) {
      await call(() => api.put('/auth/session/role', { role: toApiRole(role) }));
    }
    setSession({ token: getToken(), role, roles });
    return { ...user, role, roles };
  } catch {
    return user;
  }
}

// Google sign-ups that still need a role and phone, for this tab only.
const GOOGLE_KEY = 'askmico_google_registration';

const mockUser = (role, details) => ({
  ...authMock.user,
  ...authMock.users[role],
  ...details,
  role,
});

function startMockAccount(role) {
  const state = authMock.newAccountState[role];
  if (state) setMockState(state);
}

// Returns { user }, or { twoStep } when a sign-in code is needed.
export async function login({ accountType, email, password }) {
  if (USE_MOCKS) {
    if (isTrigger(email, triggers.wrongLoginEmail)) {
      mockAttemptsLeft = Math.max(mockAttemptsLeft - 1, 0);
      return mockError('Incorrect email or password', {
        status: 401,
        data: { code: 'INVALID_CREDENTIALS', attemptsLeft: mockAttemptsLeft },
      });
    }
    mockAttemptsLeft = authMock.loginAttempts;
    // The role emails pick their app whatever account type was chosen.
    const account = authMock.accounts[email.trim().toLowerCase()];
    if (account?.mockState) setMockState(account.mockState);
    const result = await mockResponse({
      token: authMock.token,
      user: mockUser(account?.role ?? accountType, {
        email,
        roles: account?.roles ?? [account?.role ?? accountType],
        onboardingComplete: !isTrigger(email, triggers.newUserEmail),
      }),
    });
    setSession({ token: result.token, role: result.user.role, roles: result.user.roles });
    return result;
  }

  const result = await call(() =>
    api.post('/auth/login', { email: email.trim(), password, role: toApiRole(accountType) }),
  );
  if (result.status === 'two_step_required') {
    const { challengeToken, methods, phoneHint, expiresAt } = result;
    return { twoStep: { challengeToken, methods, phoneHint, expiresAt } };
  }
  return startSession(result);
}

export async function sendTwoStepCode({ challengeToken }) {
  if (USE_MOCKS) return mockResponse({ sentTo: '+234 803 ••• 4567' });
  return call(() => api.post('/auth/login/two-step/sms', { challengeToken }));
}

// `method`: sms | totp | security_question.
export async function verifyTwoStep({ challengeToken, method, code, trustDevice = false }) {
  if (USE_MOCKS) {
    if (code === triggers.wrongOtp) {
      return mockError('That code didn’t work', { status: 422, data: { code: 'INVALID_CODE' } });
    }
    const result = await mockResponse({ token: authMock.token, user: mockUser('client', {}) });
    setSession({ token: result.token, role: 'client' });
    return result;
  }
  return startSession(
    await call(() =>
      api.post('/auth/login/two-step/verify', { challengeToken, method, code, trustDevice }),
    ),
  );
}

export async function switchRole({ role }) {
  if (!getRoles().includes(role)) {
    return mockError('You don’t have that role yet.', { status: 403, data: { code: 'NO_ROLE' } });
  }
  if (USE_MOCKS) {
    setRole(role);
    return mockResponse({ role }, 400);
  }
  const { activeRole } = await call(() => api.put('/auth/session/role', { role: toApiRole(role) }));
  setRole(fromApiRole(activeRole));
  return { role: fromApiRole(activeRole) };
}

export async function register({ role, fullName, email, phone, password }) {
  if (USE_MOCKS) {
    if (isTrigger(email, triggers.takenEmail)) {
      return mockError('An account with this email already exists.', {
        status: 409,
        data: { code: 'EMAIL_TAKEN' },
      });
    }
    return mockResponse({ email });
  }

  const data = await call(() =>
    api.post('/auth/signup', {
      role: toApiRole(SIGNUP_ROLES.includes(role) ? role : 'client'),
      fullName,
      email: email.trim(),
      phone: phone ? (toNigerianPhone(phone) ?? phone.trim()) : undefined,
      password,
      agreeToTerms: true,
    }),
  );
  return { email, ...data };
}

export async function verifyOtp({ email, code, role }) {
  if (USE_MOCKS) {
    if (code === triggers.wrongOtp) {
      return mockError('That code didn’t work', { status: 422, data: { code: 'INVALID_CODE' } });
    }
    startMockAccount(role);
    const result = await mockResponse({
      verified: true,
      token: authMock.token,
      user: mockUser(role, { email }),
    });
    setSession({ token: result.token, role: result.user.role });
    return result;
  }

  const { user } = startSession(
    await call(() => api.post('/auth/email/verify', { email: email.trim(), code })),
  );
  return { verified: true, user: await addSignupRole(user, role) };
}

export async function resendOtp({ email }) {
  if (USE_MOCKS) return mockResponse({ sent: true });
  return call(() => api.post('/auth/email/resend', { email: email.trim() }));
}

// Returns { user }, or { registration } when the sign-up still needs a role and phone.
export async function googleSignIn({ idToken, role }) {
  if (USE_MOCKS) return { registration: authMock.googleProfile };

  const result = await call(() =>
    api.post('/auth/google', { idToken, role: role ? toApiRole(role) : undefined }),
  );
  if (result.status === 'registration_required') {
    const { registrationToken, email, fullName, expiresAt } = result;
    sessionStorage.setItem(
      GOOGLE_KEY,
      JSON.stringify({ registrationToken, email, fullName, expiresAt }),
    );
    return { registration: { email, fullName } };
  }
  return startSession(result);
}

export async function getGoogleProfile() {
  if (USE_MOCKS) return mockResponse(authMock.googleProfile);

  const saved = JSON.parse(sessionStorage.getItem(GOOGLE_KEY) ?? 'null');
  if (!saved) {
    const error = new Error('Continue with Google again to finish signing up.');
    error.data = { code: 'REGISTRATION_EXPIRED' };
    throw error;
  }
  const [firstName = '', ...rest] = (saved.fullName ?? '').split(/\s+/);
  return { firstName, lastName: rest.join(' '), email: saved.email };
}

export async function googleSignup({ role, phone }) {
  if (USE_MOCKS) {
    startMockAccount(role);
    const result = await mockResponse({ token: authMock.token, user: mockUser(role, { phone }) });
    setSession({ token: result.token, role: result.user.role });
    return result;
  }

  const saved = JSON.parse(sessionStorage.getItem(GOOGLE_KEY) ?? 'null');
  const result = await call(() =>
    api.post('/auth/google/complete', {
      registrationToken: saved?.registrationToken,
      role: toApiRole(SIGNUP_ROLES.includes(role) ? role : 'client'),
      fullName: saved?.fullName,
      phone: phone ? (toNigerianPhone(phone) ?? phone.trim()) : phone,
      agreeToTerms: true,
    }),
  );
  sessionStorage.removeItem(GOOGLE_KEY);
  const { user } = startSession(result);
  return { user: await addSignupRole(user, role) };
}

export async function acceptTerms({ marketingOptIn, documentsOpened = [] }) {
  if (USE_MOCKS) return mockResponse({ accepted: true });
  const opened = Object.fromEntries(documentsOpened.map((id) => [id, true]));
  return acceptLegalDocuments({ opened, marketingOptIn });
}

export async function forgotPassword({ email }) {
  if (USE_MOCKS) return mockResponse({ sent: true });
  return call(() => api.post('/auth/password/forgot', { email: email.trim() }));
}

export async function checkResetToken({ token }) {
  if (USE_MOCKS) {
    if (token === triggers.expiredResetToken) {
      return mockError('This link has expired', { status: 410, data: { code: 'TOKEN_EXPIRED' } });
    }
    return mockResponse({ valid: true }, 0);
  }
  return call(() => api.post('/auth/password/reset/check', { token }));
}

export async function resetPassword({ token, password }) {
  if (USE_MOCKS) {
    if (token === triggers.expiredResetToken) {
      return mockError('This link has expired', { status: 410, data: { code: 'TOKEN_EXPIRED' } });
    }
    return mockResponse({ updated: true });
  }
  return call(() => api.post('/auth/password/reset', { token, newPassword: password }));
}

/** Ends the session and clears every draft kept for this tab. */
export async function logout() {
  if (!USE_MOCKS) {
    await api.post('/auth/logout').catch(() => {});
  }
  clearToken();
  sessionStorage.clear();
}

const inSeconds = (seconds) => new Date(Date.now() + seconds * 1000).toISOString();
let mockPendingPhone = null;

export const PHONE_FORMAT_ERROR = 'Enter a Nigerian mobile number, e.g. 0803 000 0000.';

/** Sent as +234…; changing the sign-in number needs `currentPassword`. */
export async function sendPhoneCode({ phone, currentPassword }) {
  const number = toNigerianPhone(phone);
  if (!number) return mockError(PHONE_FORMAT_ERROR, { status: 422, delay: 0 });
  if (USE_MOCKS) {
    mockPendingPhone = number;
    return mockResponse({ sentTo: maskPhone(number), resendAvailableAt: inSeconds(30) }, 600);
  }
  try {
    return await call(() =>
      api.post('/auth/phone', { phone: number, ...(currentPassword && { currentPassword }) }),
    );
  } catch (error) {
    const field = error.errors?.find((item) => item.path === 'phone')?.message;
    if (field) error.message = field;
    throw error;
  }
}

const WRONG_CODE = 'That code didn’t work. Check it and try again.';

/** A wrong or expired 6-digit code gets a clear message instead of "Some fields are invalid". */
async function checkCode(request) {
  try {
    return await call(request);
  } catch (error) {
    if (error.data?.code === 'CODE_EXPIRED')
      error.message = 'This code has expired. Request a new one.';
    else if (error.status === 422) error.message = WRONG_CODE;
    throw error;
  }
}

/** Mock: "000000" fails. */
export async function verifyPhoneCode({ code }) {
  if (USE_MOCKS) {
    if (code === '000000') {
      return mockError(WRONG_CODE, { status: 422, data: { code: 'INVALID_CODE' } });
    }
    const { setMockPhone } = await import('@/mocks/setupStore');
    const masked = maskPhone(mockPendingPhone ?? '08030000000');
    setMockPhone({ masked, verified: true });
    return mockResponse({ phone: masked }, 600);
  }
  return checkCode(() => api.post('/auth/phone/verify', { code }));
}

const MOCK_SECRET = 'JBSWY3DPEHPK3PXP';

/** Returns { secret, otpauthUri } for the QR code. */
export async function startAuthenticatorSetup() {
  if (USE_MOCKS) {
    return mockResponse({
      secret: MOCK_SECRET,
      otpauthUri: `otpauth://totp/AskMico%3A${encodeURIComponent(authMock.user.email)}?secret=${MOCK_SECRET}&issuer=AskMico&algorithm=SHA1&digits=6&period=30`,
    });
  }
  return call(() => api.post('/auth/two-step/authenticator'));
}

/** Mock: "000000" fails. */
export async function confirmAuthenticator({ code }) {
  if (USE_MOCKS) {
    if (code === '000000') {
      return mockError(WRONG_CODE, { status: 422, data: { code: 'INVALID_CODE' } });
    }
    return mockResponse({ enabled: true }, 600);
  }
  await checkCode(() => api.post('/auth/two-step/authenticator/confirm', { code }));
  return { enabled: true };
}

/** The API may ask for the current `password` first. */
export async function turnOffAuthenticator({ password } = {}) {
  if (USE_MOCKS) return mockResponse({ enabled: false }, 500);
  await call(() =>
    api.delete('/auth/two-step/authenticator', password ? { data: { password } } : undefined),
  );
  return { enabled: false };
}
