/**
 * Mock mode only: a little state that survives reloads, so mock services can react to what the
 * user did (finished onboarding, published a project…). Stored in localStorage.
 */
const KEY = 'askmico_mock_state';

export function getMockState() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

export function setMockState(changes) {
  localStorage.setItem(KEY, JSON.stringify({ ...getMockState(), ...changes }));
}
