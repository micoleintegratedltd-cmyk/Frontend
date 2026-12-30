import { generatePath } from 'react-router';
import { ROUTES } from '@/routes/paths';

/** The AskMico Support conversation. */
export const SUPPORT_CHAT = 'support';

/** Messages with one conversation open: a provider id or SUPPORT_CHAT. */
export const messageUrl = (conversationId) =>
  `${ROUTES.messages}?c=${encodeURIComponent(conversationId)}`;

/** In-app call from a conversation. */
export const messageCallUrl = (conversationId) =>
  generatePath(ROUTES.messageCall, { id: conversationId });
