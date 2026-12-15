import axios from 'axios';
import { clearToken, getRefreshToken, getToken, setTokens } from '@/utils/tokenStorage';

/**
 * The only file that uses Axios. Responses are unwrapped from { data }; errors become ApiErrors;
 * a 401 refreshes the tokens once and retries, then logs out.
 */

export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

const LIVE_SERVICES = new Set(
  (import.meta.env.VITE_LIVE_SERVICES ?? '')
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean),
);

/** Mock or real per service: services in VITE_LIVE_SERVICES use the real API. */
export const isMocked = (service) => USE_MOCKS && !LIVE_SERVICES.has(service);

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { Accept: 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token && !config.headers.Authorization) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Messages for codes the API sends without a readable `detail`.
const MESSAGES = {
  unauthorized: 'Your session has ended. Log in again.',
  invalid_refresh_token: 'Your session has ended. Log in again.',
  forbidden: 'You’re not allowed to do this.',
  not_found: 'We couldn’t find that.',
  too_many_requests: 'Too many attempts. Please wait a moment and try again.',
  malformed_body: 'Something went wrong sending that. Please try again.',
  network_error: 'We couldn’t reach AskMico. Check your connection and try again.',
  timeout: 'AskMico is taking too long to answer. Please try again.',
  server_error: 'Something went wrong on our side. Please try again.',
};

/** Error with `message`, `status`, `code`, `errors` ([{ path, message }]), `retryAfter`, `requestId`, `data`. */
export function toApiError(error) {
  if (error.isApiError) return error;
  const response = error.response;
  const problem = response?.data && typeof response.data === 'object' ? response.data : {};
  let code = problem.code;
  if (!code) {
    if (!response) code = error.code === 'ECONNABORTED' ? 'timeout' : 'network_error';
    else if (response.status >= 500) code = 'server_error';
  }
  const apiError = new Error(problem.detail ?? MESSAGES[code] ?? MESSAGES.server_error);
  apiError.isApiError = true;
  apiError.status = response?.status ?? null;
  apiError.code = code ?? null;
  apiError.errors = problem.errors ?? [];
  apiError.requestId = problem.requestId ?? response?.headers?.['x-request-id'] ?? null;
  const retryAfter = Number(response?.headers?.['retry-after']);
  apiError.retryAfter = Number.isFinite(retryAfter) ? retryAfter : null;
  apiError.data = { ...problem, code: code ?? null };
  return apiError;
}

// Endpoints whose 401 means "wrong details", not "expired session".
const NO_REFRESH = [
  '/auth/login',
  '/auth/token/refresh',
  '/auth/signup',
  '/auth/google',
  '/auth/email',
];

let refreshing = null; // one refresh at a time; other requests wait for it

function refreshTokens() {
  if (!refreshing) {
    const refreshToken = getRefreshToken();
    refreshing = (
      refreshToken
        ? axios.post(`${BASE_URL}/auth/token/refresh`, { refreshToken }, { timeout: 15000 })
        : Promise.reject(new Error('No refresh token'))
    )
      .then(({ data: body }) => {
        const session = body.data;
        setTokens(session);
        return session.accessToken;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

function endSession() {
  clearToken();
  sessionStorage.clear();
  window.dispatchEvent(new Event('askmico:session-ended'));
  if (!window.location.pathname.startsWith('/login')) window.location.assign('/login');
}

api.interceptors.response.use(
  (response) => {
    const body = response.data;
    if (body && typeof body === 'object' && 'data' in body) response.data = body.data;
    return response;
  },
  async (error) => {
    const config = error.config ?? {};
    const status = error.response?.status;
    const skip = NO_REFRESH.some((path) => config.url?.startsWith(path));
    if (status === 401 && !config.retried && !skip && getToken()) {
      try {
        const token = await refreshTokens();
        return api({
          ...config,
          retried: true,
          headers: { ...config.headers, Authorization: `Bearer ${token}` },
        });
      } catch {
        endSession();
      }
    }
    return Promise.reject(toApiError(error));
  },
);

/**
 * Cursor paging by id. Returns { items, before, after, hasMore }; pass `before` back for older items.
 * getPage('/notifications', { limit: 20, before: lastPage.before })
 */
export async function getPage(url, { before, after, limit = 20, params } = {}) {
  const { data } = await api.get(url, { params: { ...params, before, after, limit } });
  const items = Array.isArray(data) ? data : (data?.items ?? []);
  return {
    items,
    before: items.at(-1)?.id ?? null,
    after: items[0]?.id ?? null,
    hasMore: items.length === limit,
  };
}

/** Upload ticket → PUT to the signed URL → returns { key } to send to the API. */
export async function uploadFile(ticketUrl, file, body = {}, { onProgress } = {}) {
  const { data: ticket } = await api.post(ticketUrl, {
    contentType: file.type,
    size: file.size,
    ...body,
  });
  try {
    // Plain axios: the signed URL is storage, not the API (no token).
    await axios({
      method: ticket.method ?? 'PUT',
      url: ticket.url,
      data: file,
      headers: ticket.headers ?? { 'Content-Type': file.type },
      onUploadProgress:
        onProgress && ((event) => onProgress(event.total ? event.loaded / event.total : 0)),
    });
  } catch (error) {
    throw toApiError(error);
  }
  return { key: ticket.key };
}

/** Rejects like an API error after a short delay. */
export function mockError(message, { status = 400, data = null, delay = 400 } = {}) {
  return new Promise((_, reject) =>
    setTimeout(() => {
      const error = new Error(message);
      error.status = status;
      error.code = data?.code ?? null;
      error.data = data;
      reject(error);
    }, delay),
  );
}

/** Resolves a deep copy of mock data after a short delay. */
export function mockResponse(data, delay = 400) {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(data)), delay));
}
