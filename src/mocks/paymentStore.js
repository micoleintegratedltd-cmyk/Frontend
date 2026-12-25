import { getMockState, setMockState } from './mockState';

const mockPayments = () => getMockState().payments ?? {};

export const findMockPayment = (quoteId) => mockPayments()[quoteId] ?? null;

export function saveMockPayment(payment) {
  setMockState({ payments: { ...mockPayments(), [payment.quoteId]: payment } });
  return payment;
}

/** Total currently held in escrow by the customer's own payments. */
export const mockEscrowTotal = () =>
  Object.values(mockPayments())
    .filter((payment) => payment.status === 'held')
    .reduce((total, payment) => total + payment.amount, 0);

/** Every payment (newest last). */
export const mockPaymentList = () => Object.values(mockPayments());
