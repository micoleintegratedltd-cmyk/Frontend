// Mock mode only: state that survives reloads, so mocks can react to what the user did.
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
