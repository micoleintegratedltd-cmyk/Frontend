import { api, isMocked, mockResponse } from './api';
import supportMock from '@/mocks/support.json';

const USE_MOCKS = isMocked('support');

const TOPICS = {
  'I can’t log in': 'cannot_log_in',
  'No verification code': 'no_verification_code',
  'Account locked': 'account_locked',
};

export async function sendMessage({ topic, email, message }) {
  if (USE_MOCKS) return mockResponse({ ticketNumber: supportMock.ticketNumber, topic });

  const { data } = await api.post('/support/messages', {
    email,
    topic: TOPICS[topic] ?? 'something_else',
    message,
  });
  return { ticketNumber: `#${data.reference}`, topic };
}
