import { useEffect } from 'react';
import { useLiveEvent, usePolling } from './useLive';
import { useServiceData } from './useServiceData';

// While the live socket is down, check the badges this often.
const COUNTS_REFRESH_MS = 5000;

/** Reloads on page change, on live updates, and on a timer while the socket is down. */
export function useUnreadCounts(load, pathname, params) {
  const { data, reload } = useServiceData(load, params);

  useEffect(() => {
    reload();
  }, [pathname, reload]);

  usePolling(reload, COUNTS_REFRESH_MS);
  useLiveEvent('ready', reload);
  useLiveEvent('unread', reload);
  useLiveEvent('message.new', reload);
  useLiveEvent('notification.new', reload);

  return { counts: data, refreshCounts: reload };
}
