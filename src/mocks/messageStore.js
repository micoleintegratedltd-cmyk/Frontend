import { generatePath } from 'react-router';
import { mockBookings } from './bookingStore';
import { findMockJobForQuote, mockJobs } from './jobStore';
import messagesJson from './messages.json';
import { toMockIso, withMockDates } from './mockDates';
import { getMockState, setMockState } from './mockState';
import { findMockProvider } from './providerCatalog';
import { findMockQuote, mockQuotes } from './quoteStore';
import { ROUTES } from '@/routes/paths';

/** One conversation per provider (id = provider id) plus "support". */
export const SUPPORT_ID = 'support';
export const mockChatReplies = {
  provider: messagesJson.providerReply,
  support: messagesJson.supportReply,
};
const seeds = withMockDates(messagesJson.conversations);
const saved = () => getMockState().chats ?? {};
const seedOf = (id) => seeds.find((seed) => seed.id === id);

/** Local time with seconds, so it sorts with the sample "YYYY-MM-DDTHH:MM" dates. */
function localNow() {
  const date = new Date();
  const seconds = String(date.getSeconds()).padStart(2, '0');
  const ms = String(date.getMilliseconds()).padStart(3, '0');
  return `${toMockIso(date)}:${seconds}.${ms}`;
}

/** A provider id or "support"; anything else isn't a conversation. */
export const isMockConversation = (id) => id === SUPPORT_ID || Boolean(findMockProvider(id));

const weekday = (value) =>
  value ? new Date(value).toLocaleDateString('en-GB', { weekday: 'long' }) : '';

/** Fills {workDay} and {visitDay} in sample messages. */
function fillSample(seed, message) {
  if (!message.text) return message;
  const quote = seed.quoteId && findMockQuote(seed.quoteId);
  const booking = seed.bookingId && mockBookings()[seed.bookingId];
  return {
    ...message,
    id: `${seed.id}-${message.id}`,
    text: message.text
      .replace('{workDay}', weekday(quote?.workAt))
      .replace('{visitDay}', weekday(booking?.visitAt)),
  };
}

/** Every message in a conversation, oldest first. */
export function mockConversationMessages(id) {
  const seed = seedOf(id);
  const samples = seed ? seed.messages.map((message) => fillSample(seed, message)) : [];
  return [...samples, ...(saved()[id]?.messages ?? [])].sort((a, b) =>
    a.sentAt.localeCompare(b.sentAt),
  );
}

export function addMockChatMessage(id, message) {
  const chat = saved()[id] ?? {};
  const added = { id: crypto.randomUUID(), sentAt: localNow(), ...message };
  setMockState({
    chats: { ...saved(), [id]: { ...chat, messages: [...(chat.messages ?? []), added] } },
  });
  return added;
}

const readAtOf = (id) => saved()[id]?.readAt ?? seedOf(id)?.readAt ?? null;

/** Messages from the provider or support since the customer last opened the conversation. */
export function mockUnreadCount(id) {
  const readAt = readAtOf(id) ?? '';
  return mockConversationMessages(id).filter(
    (message) => message.from !== 'customer' && message.sentAt > readAt,
  ).length;
}

export function markMockConversationRead(id) {
  const chat = saved()[id] ?? {};
  setMockState({ chats: { ...saved(), [id]: { ...chat, readAt: localNow() } } });
}

/** Conversation ids with at least one message (samples first, then new ones). */
export function mockConversationIds() {
  const started = Object.keys(saved()).filter(
    (id) => !seedOf(id) && mockConversationMessages(id).length,
  );
  return [...seeds.map((seed) => seed.id), ...started];
}

export const totalMockUnread = () =>
  mockConversationIds().reduce((total, id) => total + mockUnreadCount(id), 0);

const projectUrl = (projectId) => generatePath(ROUTES.project, { id: projectId });
const jobAbout = (job) => ({
  label: `${job.service} · Job #${job.id}`,
  to: generatePath(ROUTES.job, { id: job.id }),
});
const quoteAbout = (quote) => ({
  label: `${quote.service} · Quote #${quote.id}`,
  to: projectUrl(quote.projectId),
});
const bookingAbout = (booking) => ({
  label: `Site visit · Booking #${booking.id}`,
  to: projectUrl(booking.projectId),
});

/** The quote’s job, the quote, the booking, or the provider’s latest one; else null. */
export function mockConversationAbout(id) {
  const seed = seedOf(id);
  if (seed?.quoteId) {
    const job = findMockJobForQuote(seed.quoteId);
    return job ? jobAbout(job) : quoteAbout(findMockQuote(seed.quoteId));
  }
  const booking = seed?.bookingId && mockBookings()[seed.bookingId];
  if (booking) return bookingAbout(booking);

  const job = mockJobs().find((item) => item.providerId === id);
  if (job) return jobAbout(job);
  const quote = mockQuotes().find((item) => item.providerId === id);
  if (quote) return quoteAbout(quote);
  const visit = Object.values(mockBookings()).find((item) => item.providerId === id);
  return visit ? bookingAbout(visit) : null;
}

export const mockChatName = (id) => seedOf(id)?.chatName;
export const mockSupport = messagesJson.support;

// Phone numbers, @handles and links to other chat apps: AskMico hides these messages.
const CONTACT_PATTERN =
  /(\+?\d[\d\s-]{8,}\d)|(@[a-z0-9_.]{3,})|whats\s?app|wa\.me|instagram|telegram/i;
export const sharesContact = (text) => CONTACT_PATTERN.test(text);
