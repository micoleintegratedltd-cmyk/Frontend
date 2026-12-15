const TOKEN_KEY = 'askmico_token';
const REFRESH_KEY = 'askmico_refresh_token';
const ROLE_KEY = 'askmico_role';
const ROLES_KEY = 'askmico_roles';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);

export const getRefreshToken = () => localStorage.getItem(REFRESH_KEY);

export function setTokens({ accessToken, refreshToken }) {
  setToken(accessToken);
  if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
}

const ROLE_VALUES = ['client', 'artisan', 'sme', 'agency', 'vendor', 'field_verifier'];

/**
 * The signed-in user's role ("client", "artisan", "sme", "agency"…).
 * Sessions from before roles were stored (or with an unknown role) are customers.
 */
export function getRole() {
  const role = localStorage.getItem(ROLE_KEY);
  return ROLE_VALUES.includes(role) ? role : 'client';
}

/** Every role this user can switch between (Switch role); just the current one for most users. */
export function getRoles() {
  try {
    const roles = JSON.parse(localStorage.getItem(ROLES_KEY));
    if (Array.isArray(roles) && roles.length) return roles;
  } catch {
    // ignore a broken value
  }
  return [getRole()];
}

/** Starts a session: tokens, the active role and all the user's roles. */
export function setSession({ token, refreshToken, role, roles = [role] }) {
  setTokens({ accessToken: token, refreshToken });
  localStorage.setItem(ROLE_KEY, role);
  localStorage.setItem(ROLES_KEY, JSON.stringify(roles));
}

/** Switch role: use another of the user's roles with the same sign-in. */
export function setRole(role) {
  localStorage.setItem(ROLE_KEY, role);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(ROLE_KEY);
  localStorage.removeItem(ROLES_KEY);
}
