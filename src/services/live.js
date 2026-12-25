import { endSession, isMocked, liveSocketUrl, refreshTokens } from './api';
import { getToken } from '@/utils/tokenStorage';

/** One socket per tab; screens poll while it’s closed. Mocks call `emitLive`. */

// The services each app reads chats, badges and notifications from.
const APP_SERVICES = {
  client: ['message', 'notification', 'dashboard'],
};

const RETRY_SECONDS = [1, 2, 5, 10, 20, 30];
const TOO_MANY_RETRY_SECONDS = 60;
const PING_MS = 25000;
const SILENT_MS = 60000;
const TYPING_GAP_MS = 2000;

const listeners = new Map();
let socket = null;
let status = 'off';
let path = null;
let users = 0;
let attempt = 0;
let everReady = false;
let userId = null;
let retryTimer = null;
let pingTimer = null;
let lastHeard = 0;
const lastTyping = new Map();

/** Socket on (and the service names it serves) when this app reads chats from the real API. */
export const liveEnabled = (app) => (APP_SERVICES[app] ?? []).some((name) => !isMocked(name));

export const liveStatus = () => status;

/** Calls `handler(payload)` for each `type` event; returns the unsubscribe function. */
export function onLive(type, handler) {
  if (!listeners.has(type)) listeners.set(type, new Set());
  listeners.get(type).add(handler);
  return () => listeners.get(type).delete(handler);
}

export function emitLive(type, payload = {}) {
  listeners.get(type)?.forEach((handler) => handler(payload));
}

function setStatus(next) {
  if (status === next) return;
  status = next;
  emitLive('status', { status });
}

function send(frame) {
  if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(frame));
}

const authenticate = () => {
  const token = getToken();
  if (token) send({ type: 'auth', token });
};

function stopTimers() {
  clearTimeout(retryTimer);
  clearInterval(pingTimer);
  retryTimer = null;
  pingTimer = null;
}

function retry(seconds) {
  stopTimers();
  setStatus('polling');
  if (!users) return;
  const delay = seconds ?? RETRY_SECONDS[Math.min(attempt, RETRY_SECONDS.length - 1)];
  attempt += 1;
  retryTimer = setTimeout(connect, delay * 1000 * (0.8 + Math.random() * 0.4));
}

function handleFrame(event) {
  if (event.target !== socket) return;
  lastHeard = Date.now();
  let frame;
  try {
    frame = JSON.parse(event.data);
  } catch {
    return;
  }
  const { type, ...payload } = frame;
  if (type === 'ready') {
    const reconnected = everReady;
    attempt = 0;
    everReady = true;
    userId = payload.userId ?? null;
    setStatus('open');
    emitLive('ready', payload);
    if (reconnected) emitLive('resync', {});
    return;
  }
  if (type === 'pong' || (type === 'typing' && payload.userId === userId)) return;
  emitLive(type, payload);
}

function handleClose(event) {
  if (event.target !== socket) return;
  socket = null;
  stopTimers();
  if (!users) {
    setStatus('off');
    return;
  }
  if (event.code === 4001) {
    setStatus('polling');
    refreshTokens().then(() => connect(), endSession);
    return;
  }
  retry(event.code === 4029 ? TOO_MANY_RETRY_SECONDS : undefined);
}

function connect() {
  stopTimers();
  if (!users || !path || !getToken() || socket) return;
  setStatus('connecting');
  try {
    socket = new WebSocket(liveSocketUrl(path));
  } catch {
    socket = null;
    retry();
    return;
  }
  socket.addEventListener('open', (event) => {
    if (event.target !== socket) return;
    lastHeard = Date.now();
    authenticate();
    pingTimer = setInterval(() => {
      if (Date.now() - lastHeard > SILENT_MS) socket?.close();
      else send({ type: 'ping' });
    }, PING_MS);
  });
  socket.addEventListener('message', handleFrame);
  socket.addEventListener('close', handleClose);
}

const reconnectNow = () => {
  if (users && !socket) {
    attempt = 0;
    connect();
  }
};

/** Opens the socket (shared by everyone who calls it); returns the function that releases it. */
export function startLive(socketPath) {
  path = socketPath;
  users += 1;
  if (users === 1) {
    window.addEventListener('askmico:tokens', authenticate);
    window.addEventListener('online', reconnectNow);
  }
  connect();
  return () => {
    users -= 1;
    if (users) return;
    window.removeEventListener('askmico:tokens', authenticate);
    window.removeEventListener('online', reconnectNow);
    stopTimers();
    everReady = false;
    attempt = 0;
    const closing = socket;
    socket = null;
    closing?.close(1000);
    setStatus('off');
  };
}

/** "Typing…" for `conversationId` (an API id), sent at most every 2 seconds. */
export function sendTyping(conversationId) {
  if (status !== 'open' || !conversationId) return;
  const now = Date.now();
  if (now - (lastTyping.get(conversationId) ?? 0) < TYPING_GAP_MS) return;
  lastTyping.set(conversationId, now);
  send({ type: 'typing', conversationId });
}

/** Mock mode: the other side reads your message, types, then answers after `replyMs` (or not). */
export function mockConversationActivity(conversationId, replyMs = null) {
  setTimeout(() => emitLive('message.read', { conversationId }), 1100);
  if (!replyMs) return;
  setTimeout(() => emitLive('typing', { conversationId }), Math.min(1400, replyMs - 400));
  setTimeout(() => emitLive('message.new', { conversationId }), replyMs + 50);
}
