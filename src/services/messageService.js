import { api, isMocked, mockError, mockResponse, uploadFile } from './api';
import { getJob } from './adapters/jobs';
import { initialsOf } from './adapters/shared';
import { mockConversationActivity } from './live';
import { ROUTES } from '@/routes/paths';
import {
  SUPPORT_ID,
  addMockChatMessage,
  isMockConversation,
  markMockConversationRead,
  mockChatName,
  mockChatReplies,
  mockConversationAbout,
  mockConversationIds,
  mockConversationMessages,
  mockSupport,
  mockUnreadCount,
  sharesContact,
} from '@/mocks/messageStore';
import { mockBookings } from '@/mocks/bookingStore';
import { mockJobs } from '@/mocks/jobStore';
import { findMockProvider } from '@/mocks/providerCatalog';
import { withReadMarks } from '@/utils/readReceipts';
import {
  findMockQuote,
  mockQuotes,
  quoteTotal,
  reviseMockQuote,
  updateMockQuote,
} from '@/mocks/quoteStore';

/** Conversation id = provider id or "support". Mock: the other side answers after a moment. */
const USE_MOCKS = isMocked('message');
const REPLY_DELAY = 2500;

// The API has one conversation per project and provider; the app shows one per provider (its id
// is the provider's id), so a provider's conversations are merged. The AskMico support chat
// (kind "support") keeps the id "support" in the app.

const isSupport = (item) => item.kind === 'support';
const listAll = () => api.get('/conversations').then(({ data }) => data);
const listConversations = () => listAll().then((data) => data.filter((item) => !isSupport(item)));
// Starts the support chat the first time; returns it.
const openSupport = () => api.post('/conversations/support').then(({ data }) => data);

function supportFromApi(item) {
  const { name, initials, about } = mockSupport;
  const last = item?.lastMessage;
  return {
    id: SUPPORT_ID,
    support: true,
    name,
    initials,
    image: null,
    about: { label: about },
    last: last ? { text: last.preview, sentAt: last.at, mine: last.mine } : null,
    unread: item?.unread ?? 0,
  };
}
const ofProvider = (conversations, providerId) =>
  conversations
    .filter((item) => item.with.id === providerId || item.id === providerId)
    .sort((a, b) =>
      (b.lastMessage?.at ?? b.createdAt).localeCompare(a.lastMessage?.at ?? a.createdAt),
    );

function liveConversation(group) {
  const latest = group[0];
  const last = group
    .map((item) => item.lastMessage)
    .filter(Boolean)
    .sort((a, b) => b.at.localeCompare(a.at))[0];
  return {
    id: latest.with.id,
    support: false,
    name: latest.with.name,
    initials: initialsOf(latest.with.name),
    image: null,
    about: {
      label: latest.title,
      to: latest.projectId ? ROUTES.project.replace(':id', latest.projectId) : null,
    },
    last: last ? { text: last.preview, sentAt: last.at, mine: last.mine } : null,
    unread: group.reduce((total, item) => total + item.unread, 0),
  };
}

function groupByProvider(conversations) {
  const ids = [...new Set(conversations.map((item) => item.with.id))];
  return ids
    .map((id) => liveConversation(ofProvider(conversations, id)))
    .sort((a, b) => (b.last?.sentAt ?? '').localeCompare(a.last?.sentAt ?? ''));
}

function messageFromApi(message, quoteId, other = 'provider') {
  const type = message.attachment?.contentType ?? '';
  return {
    id: message.id,
    from: message.mine ? 'customer' : other,
    sentAt: message.createdAt,
    ...(message.mine && { read: Boolean(message.read) }),
    ...(!message.mine && message.staff && { sender: message.staff.firstName }),
    ...(quoteId && { quoteId }),
    ...(message.body && { text: message.body }),
    ...(type.startsWith('image') && { image: message.attachment.url }),
    ...(type.startsWith('audio') && { voice: { url: message.attachment.url, seconds: null } }),
  };
}

/** Every message in the provider's conversations, oldest first, tagged with their job (quote). */
async function liveMessages(group, jobsByProject = {}) {
  const pages = await Promise.all(
    group.map((item) =>
      api
        .get(`/conversations/${item.id}/messages`, { params: { limit: 100 } })
        .then(({ data }) =>
          data.map((message) => messageFromApi(message, jobsByProject[item.projectId])),
        ),
    ),
  );
  return pages.flat().sort((a, b) => a.sentAt.localeCompare(b.sentAt));
}

/** The conversation to send to: the newest with this provider, or a new one on their job. */
async function targetConversation(providerId, projectId) {
  const group = ofProvider(await listConversations(), providerId);
  const match = projectId ? group.find((item) => item.projectId === projectId) : group[0];
  if (match) return match.id;
  let project = projectId;
  if (!project) {
    const { data: jobs } = await api.get('/jobs', { params: { status: 'all' } });
    project = jobs.find((job) => job.provider?.id === providerId)?.projectId;
  }
  if (!project) {
    throw Object.assign(
      new Error('You can message a provider once they’re on one of your projects.'),
      {
        status: 403,
        data: { code: 'CANNOT_MESSAGE' },
      },
    );
  }
  const { data } = await api.post('/conversations', { projectId: project, providerId });
  return data.id;
}

async function sendLive(conversationId, { text, image, voice }) {
  const attachment =
    image ??
    (voice && new File([voice.blob], 'voice-note.webm', { type: voice.blob.type || 'audio/webm' }));
  const key = attachment ? (await uploadFile('/conversations/uploads', attachment)).key : null;
  const { data } = await api.post(`/conversations/${conversationId}/messages`, {
    body: text || null,
    attachmentKey: key,
  });
  return messageFromApi(data);
}

const notFound = () =>
  mockError('We couldn’t find this conversation.', { status: 404, data: { code: 'NOT_FOUND' } });

const isCustomer = (message) => message.from === 'customer';

function preview(message) {
  if (message.text) return message.text;
  if (message.image) return 'Photo';
  if (message.voice) return 'Voice note';
  if (message.quote) return 'Revised quote';
  return '';
}

function toConversation(id) {
  const messages = mockConversationMessages(id);
  const last = messages.filter((message) => !message.hidden).at(-1);
  const base = {
    id,
    about: null,
    last: last
      ? { text: preview(last), sentAt: last.sentAt, mine: last.from === 'customer' }
      : null,
    unread: mockUnreadCount(id),
  };
  if (id === SUPPORT_ID) {
    const { name, initials, about } = mockSupport;
    return { ...base, support: true, name, initials, image: null, about: { label: about } };
  }
  const provider = findMockProvider(id);
  return {
    ...base,
    support: false,
    name: mockChatName(id) ?? provider.name,
    initials: provider.name.slice(0, 2).toUpperCase(),
    image: provider.image,
    about: mockConversationAbout(id),
  };
}

/** Every conversation, newest message first. */
export async function getConversations() {
  if (USE_MOCKS) {
    const conversations = mockConversationIds()
      .map(toConversation)
      .sort((a, b) => (b.last?.sentAt ?? '').localeCompare(a.last?.sentAt ?? ''));
    return mockResponse(conversations, 150);
  }

  const conversations = await listAll();
  return [
    ...groupByProvider(conversations.filter((item) => !isSupport(item))),
    supportFromApi(conversations.find(isSupport)),
  ];
}

/** Messages tab: conversations with the providers on one project (booked, quoted or hired). */
export async function getProjectConversations({ projectId }) {
  if (USE_MOCKS) {
    const onProject = (item) => item.projectId === projectId;
    const providerIds = new Set(
      [...mockQuotes(), ...Object.values(mockBookings()), ...mockJobs()]
        .filter(onProject)
        .map((item) => item.providerId),
    );
    const conversations = [...providerIds]
      .map(toConversation)
      .sort((a, b) => (b.last?.sentAt ?? '').localeCompare(a.last?.sentAt ?? ''));
    return mockResponse(conversations, 150);
  }

  const conversations = (await listConversations()).filter((item) => item.projectId === projectId);
  return groupByProvider(conversations);
}

/** Any provider can be opened; the conversation starts with the first message. */
export async function getConversation({ id }) {
  if (USE_MOCKS) {
    if (!isMockConversation(id)) return notFound();
    const messages = mockConversationMessages(id);
    const quotes = messages
      .filter((message) => message.quote)
      .map((message) => findMockQuote(message.quoteId))
      .map(({ id: quoteId, status, version }) => [quoteId, { id: quoteId, status, version }]);
    return mockResponse(
      {
        ...toConversation(id),
        liveIds: [id],
        messages: withReadMarks(messages, isCustomer),
        quotes: Object.fromEntries(quotes),
      },
      150,
    );
  }

  if (id === SUPPORT_ID) {
    const support = await openSupport();
    const { data } = await api.get(`/conversations/${support.id}/messages`, {
      params: { limit: 100 },
    });
    return {
      ...supportFromApi(support),
      liveIds: [support.id],
      messages: data
        .map((message) => messageFromApi(message, null, 'support'))
        .sort((a, b) => a.sentAt.localeCompare(b.sentAt)),
      quotes: {},
    };
  }
  const group = ofProvider(await listConversations(), id);
  if (!group.length) {
    // No conversation yet: it starts with the first message.
    const { data } = await api.get(`/discovery/providers/${id}`);
    return {
      id,
      support: false,
      name: data.name,
      initials: initialsOf(data.name),
      image: data.photoUrl,
      about: null,
      last: null,
      unread: 0,
      liveIds: [],
      messages: [],
      quotes: {},
    };
  }
  const { data: jobs } = await api.get('/jobs', { params: { status: 'all' } });
  const jobsByProject = Object.fromEntries(
    jobs
      .filter((job) => job.provider?.id === group[0].with.id)
      .map((job) => [job.projectId, job.id]),
  );
  return {
    ...liveConversation(group),
    liveIds: group.map((item) => item.id),
    messages: await liveMessages(group, jobsByProject),
    quotes: {},
  };
}

/** The customer has seen every message in the conversation. */
export async function markConversationRead({ id }) {
  if (USE_MOCKS) {
    markMockConversationRead(id);
    return mockResponse(null, 0);
  }

  if (id === SUPPORT_ID) {
    const support = (await listAll()).find(isSupport);
    if (support?.unread) await api.post(`/conversations/${support.id}/read`);
    return null;
  }
  const group = ofProvider(await listConversations(), id).filter((item) => item.unread);
  await Promise.all(group.map((item) => api.post(`/conversations/${item.id}/read`)));
  return null;
}

/** Mock: Chidi's first answer in a quote's chat is the revised quote; others say thanks. */
function mockReply(conversationId, quoteId) {
  if (conversationId === SUPPORT_ID) {
    addMockChatMessage(conversationId, { from: 'support', text: mockChatReplies.support });
    return;
  }
  const quote = quoteId && findMockQuote(quoteId);
  if (
    quote?.revision &&
    quote.version === 1 &&
    ['received', 'negotiating'].includes(quote.status)
  ) {
    const { version, workAt, ...revised } = reviseMockQuote(quoteId);
    addMockChatMessage(conversationId, {
      from: 'provider',
      quoteId,
      quote: { version, total: quoteTotal(revised), workAt },
    });
    return;
  }
  addMockChatMessage(conversationId, {
    from: 'provider',
    ...(quoteId && { quoteId }),
    text: mockChatReplies.provider,
  });
}

function sendMock(conversationId, { quoteId, text, image, voice }) {
  const hidden = Boolean(text && sharesContact(text));
  const message = addMockChatMessage(conversationId, {
    from: 'customer',
    ...(quoteId && { quoteId }),
    ...(hidden ? { hidden: true } : text && { text }),
    // Object URLs only work until the page is reloaded.
    ...(image && { image: URL.createObjectURL(image) }),
    ...(voice && { voice: { url: voice.url, seconds: voice.seconds } }),
  });
  if (quoteId && findMockQuote(quoteId).status === 'received') {
    updateMockQuote(quoteId, { status: 'negotiating' });
  }
  setTimeout(() => mockReply(conversationId, quoteId), REPLY_DELAY);
  mockConversationActivity(conversationId, REPLY_DELAY);
  return mockResponse(message, 200);
}

/** Returns the message (`hidden` when it shared contact details). */
export async function sendMessage({ conversationId, text, image, voice }) {
  if (USE_MOCKS) {
    if (!isMockConversation(conversationId)) return notFound();
    return sendMock(conversationId, { text, image, voice });
  }

  if (conversationId === SUPPORT_ID) {
    return sendLive((await openSupport()).id, { text, image, voice });
  }
  return sendLive(await targetConversation(conversationId), { text, image, voice });
}

/** { messages (about one quote, oldest first), liveIds (its API conversations) }. */
export async function getQuoteMessages({ quoteId }) {
  if (USE_MOCKS) {
    const quote = findMockQuote(quoteId);
    const messages = quote
      ? mockConversationMessages(quote.providerId).filter((message) => message.quoteId === quoteId)
      : [];
    return mockResponse(
      { messages: withReadMarks(messages, isCustomer), liveIds: quote ? [quote.providerId] : [] },
      150,
    );
  }

  const job = await getJob(quoteId);
  const group = ofProvider(await listConversations(), job.provider.id).filter(
    (item) => item.projectId === job.project.id,
  );
  return {
    messages: await liveMessages(group, { [job.project.id]: quoteId }),
    liveIds: group.map((item) => item.id),
  };
}

/** Send a message about a quote (same fields as sendMessage). Returns the message. */
export async function sendQuoteMessage({ quoteId, text, image, voice }) {
  if (USE_MOCKS) {
    return sendMock(findMockQuote(quoteId).providerId, { quoteId, text, image, voice });
  }

  const job = await getJob(quoteId);
  const message = await sendLive(await targetConversation(job.provider.id, job.project.id), {
    text,
    image,
    voice,
  });
  return { ...message, quoteId };
}
