import axios from 'axios';
import { clearToken, getRefreshToken, getToken, setTokens } from '@/utils/tokenStorage';

export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

const LIVE_SERVICES = new Set(
  (import.meta.env.VITE_LIVE_SERVICES ?? '')
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean),
);

// Services listed in VITE_LIVE_SERVICES use the real API even when mocks are on.
export const isMocked = (service) => USE_MOCKS && !LIVE_SERVICES.has(service);

// Endpoints are under /api/v1; in development the proxy is used when it is set (CORS).
const withApiPath = (url) =>
  url.replace(/\/+$/, '').endsWith('/api/v1') ? url : `${url.replace(/\/+$/, '')}/api/v1`;
const BASE_URL =
  import.meta.env.DEV && import.meta.env.VITE_API_PROXY_TARGET
    ? '/api/v1'
    : withApiPath(import.meta.env.VITE_API_BASE_URL || '');

/** The live socket's URL (`path` from GET /config), on the API's host or the dev proxy. */
export function liveSocketUrl(path) {
  const base = BASE_URL.startsWith('http') ? BASE_URL : window.location.origin;
  const url = new URL(path, base);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  return url.toString();
}

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { Accept: 'application/json' },
  // Lists go as repeated keys: ids=a&ids=b.
  paramsSerializer: { indexes: null },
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

/** Adds status, code, field errors, request and response body for the console. */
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
  apiError.request = { method: error.config?.method?.toUpperCase(), url: error.config?.url };
  apiError.body = response?.data ?? null;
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

/** The live socket re-authenticates on `askmico:tokens`. */
export function refreshTokens() {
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
        window.dispatchEvent(new Event('askmico:tokens'));
        return session.accessToken;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

export function endSession() {
  clearToken();
  sessionStorage.clear();
  window.dispatchEvent(new Event('askmico:session-ended'));
  if (!window.location.pathname.startsWith('/login')) window.location.assign('/login');
}

api.interceptors.response.use(
  (response) => {
    const body = response.data;
    if (body && typeof body === 'object' && 'data' in body) {
      const { data, ...meta } = body;
      response.data = data;
      response.meta = meta; // e.g. nextBefore, unread
    }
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

/** Cursor paging: pass the returned `before` to load older items. */
export async function getPage(url, { before, after, limit = 20, params } = {}) {
  const { data, meta = {} } = await api.get(url, { params: { ...params, before, after, limit } });
  const items = Array.isArray(data) ? data : (data?.items ?? []);
  const next = 'nextBefore' in meta ? meta.nextBefore : (items.at(-1)?.id ?? null);
  return {
    items,
    meta,
    before: next,
    after: items[0]?.id ?? null,
    hasMore: 'nextBefore' in meta ? Boolean(meta.nextBefore) : items.length === limit,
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

export function mockResponse(data, delay = 400) {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(data)), delay));
}
