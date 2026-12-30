import accountMock from './account.json';
import customerMock from './customer.json';
import { mockAddresses } from './addressStore';
import { getMockState, setMockState } from './mockState';

const REQUIRED = ['account', 'location', 'phone'];

/** Mock mode: the customer's phone, { masked, verified }. */
export const mockPhone = () =>
  getMockState().phone ?? {
    masked: accountMock.user.phoneMasked,
    verified: accountMock.user.verified,
  };

export const setMockPhone = (changes) => setMockState({ phone: { ...mockPhone(), ...changes } });

/** Posting needs a saved address and a verified phone; onboarding completes everything. */
export function mockSetup() {
  const finished = Boolean(getMockState().setupComplete);
  const done = {
    account: true,
    location: finished || mockAddresses().length > 0,
    phone: finished || mockPhone().verified,
    notifications: finished,
  };
  const steps = customerMock.setup.steps.map((step) => ({
    ...step,
    required: REQUIRED.includes(step.id),
    done: done[step.id],
  }));
  const readyToPost = REQUIRED.every((id) => done[id]);
  return {
    complete: readyToPost,
    readyToPost,
    done: steps.filter((step) => step.done).length,
    total: steps.length,
    steps,
  };
}
