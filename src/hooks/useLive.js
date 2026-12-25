import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useAppConfig } from './useAppConfig';
import { liveEnabled, liveStatus, onLive, startLive } from '@/services/live';

const TYPING_MS = 4000;

/** Runs `handler(payload)` on each live `type` event while mounted. */
export function useLiveEvent(type, handler) {
  const latest = useRef(handler);
  useEffect(() => {
    latest.current = handler;
  });
  useEffect(() => onLive(type, (payload) => latest.current(payload)), [type]);
}

/** "off" | "connecting" | "open" | "polling". */
export function useLiveStatus() {
  return useSyncExternalStore((notify) => onLive('status', notify), liveStatus);
}

/** Signed-in layouts: keeps the live socket open while `app` reads chats from the real API. */
export function useAppLive(app) {
  const path = useAppConfig().config?.livePath;
  const enabled = liveEnabled(app);
  useEffect(() => (enabled && path ? startLive(path) : undefined), [enabled, path]);
}

/** Calls `reload` every `ms` while the socket isn't open, and after missed updates. */
export function usePolling(reload, ms) {
  const open = useLiveStatus() === 'open';
  useEffect(() => {
    if (open) return undefined;
    const timer = setInterval(reload, ms);
    return () => clearInterval(timer);
  }, [open, reload, ms]);
  useLiveEvent('resync', reload);
}

const inChat = (ids, payload) => Boolean(ids?.includes(payload.conversationId));

/** Reloads on a new message in `ids` (any conversation when null) or a read receipt in `ids`. */
export function useChatEvents(reload, ids = null) {
  useLiveEvent('message.new', (payload) => (!ids || inChat(ids, payload)) && reload());
  useLiveEvent('message.read', (payload) => inChat(ids, payload) && reload());
}

/** Chat screens: useChatEvents, after missed updates, and every `ms` while the socket is down. */
export function useChatUpdates(reload, ids = null, ms = 3000) {
  usePolling(reload, ms);
  useChatEvents(reload, ids);
}

/** True for a few seconds after the other side types in one of `ids`. */
export function useTyping(ids) {
  const [typing, setTyping] = useState(false);
  const timer = useRef(null);

  useLiveEvent('typing', (payload) => {
    if (!inChat(ids, payload)) return;
    setTyping(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setTyping(false), TYPING_MS);
  });
  useLiveEvent('message.new', (payload) => {
    if (!inChat(ids, payload)) return;
    clearTimeout(timer.current);
    setTyping(false);
  });
  useEffect(() => () => clearTimeout(timer.current), []);

  return typing;
}

/** Notification lists: reload on a new notification and after missed updates. */
export function useNotificationUpdates(reload) {
  useLiveEvent('notification.new', reload);
  useLiveEvent('resync', reload);
}
