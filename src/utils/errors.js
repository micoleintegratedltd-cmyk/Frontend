export const FRIENDLY_ERROR = 'Something went wrong. Please try again.';

const logged = new WeakSet();

/** Logs an error once: API errors with the request and the full response body. */
export function logError(error) {
  if (!error || typeof error !== 'object' || logged.has(error)) return;
  logged.add(error);
  if (error.isApiError) {
    const { method = '', url = '' } = error.request ?? {};
    console.error(
      `AskMico API ${method} ${url} → ${error.status ?? 'no response'}`.replace(/\s+/g, ' '),
      error.body ?? error.data,
      error,
    );
  } else {
    console.error(error);
  }
}

/** The API’s message or ours; JavaScript errors get `fallback`. Every error is logged. */
export function errorMessage(error, fallback = FRIENDLY_ERROR) {
  if (!error) return fallback;
  if (typeof error === 'string') return error;
  logError(error);
  const ours = error instanceof Error && error.name === 'Error' && error.message;
  return ours || fallback;
}
