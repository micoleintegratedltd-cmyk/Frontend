/** "seun.badmus@gmail.com" → "s•••••s@gmail.com" */
export function maskEmail(email) {
  const [local, domain] = email.split('@');
  if (!domain || local.length < 2) return email;
  return `${local[0]}•••••${local[local.length - 1]}@${domain}`;
}

/** 582 → "9:42" (or "09:42" with padMinutes). */
export function formatTimer(totalSeconds, { padMinutes = false } = {}) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${padMinutes ? String(minutes).padStart(2, '0') : minutes}:${seconds}`;
}

/** Date → "09:41" */
export function formatClock(date) {
  return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

/**
 * Money is in kobo everywhere (₦1 = 100 kobo, as the API sends it).
 * 8500000 → "₦85,000"; 8500050 → "₦85,000.50".
 */
export function formatCurrency(kobo) {
  const naira = Math.round(kobo) / 100;
  const decimals = Number.isInteger(naira) ? 0 : 2;
  return `₦${naira.toLocaleString('en-NG', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

/** "2026-11-08T09:00" → "Sat 08 Nov" (add { year: true } for "Sat 08 Nov 2026"). */
export function formatDay(value, { year = false } = {}) {
  const date = new Date(value);
  const weekday = date.toLocaleDateString('en-GB', { weekday: 'short' });
  const day = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  return `${weekday} ${day}${year ? ` ${date.getFullYear()}` : ''}`;
}

/** "2026-11-08T09:00" → "9:00 AM" */
export function formatTime(value) {
  return new Date(value).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

/** "2026-11-08T09:00" → "9 AM" (or "9:30 AM"). */
export function formatHour(value) {
  return formatTime(value).replace(':00', '');
}

/** "2026-11-08T09:00" → "Sat" */
export function formatWeekday(value) {
  return new Date(value).toLocaleDateString('en-GB', { weekday: 'short' });
}

/** "2026-11-06T10:00" → "Thu 06 Nov · 10:00 AM" */
export function formatDayTime(value) {
  return `${formatDay(value)} · ${formatTime(value)}`;
}

/** 38 → "0:38" (audio length in seconds). */
export function formatDuration(totalSeconds) {
  return formatTimer(Math.max(0, Math.round(totalSeconds)));
}

/** "2026-11-06T10:00" → "Thu 06 Nov, 10 AM" (pass ' · ' for "Thu 06 Nov · 10 AM"). */
export function formatDayHour(value, separator = ', ') {
  return `${formatDay(value)}${separator}${formatHour(value)}`;
}

const isToday = (value) => new Date(value).toDateString() === new Date().toDateString();

/** Quote expiry: "Today, 6 PM", or "10 Nov" on another day. */
export function formatExpiry(value) {
  if (isToday(value)) return `Today, ${formatHour(value)}`;
  return new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

/** When something happened: "Today, 4:10 PM", or "Thu 06 Nov, 4:10 PM" on another day. */
export function formatMoment(value) {
  return `${isToday(value) ? 'Today' : formatDay(value)}, ${formatTime(value)}`;
}

/** "2026-11-06T10:00" → "06 Nov" */
export function formatShortDate(value) {
  return new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

/** 176 → "2 h 56 min" (45 → "45 min"). */
export function formatMinutes(total) {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return hours ? `${hours} h ${minutes} min` : `${minutes} min`;
}

const DAY_MS = 86400000;
/** Whole calendar days between `value` and today (0 = today, 1 = yesterday). */
const daysAgo = (value) => {
  const day = new Date(value);
  day.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((today - day) / DAY_MS);
};

/** Conversation list: "16:42" today, "Yesterday", "Tue" this week, else "06 Nov". */
export function formatRecent(value) {
  const days = daysAgo(value);
  if (days <= 0) return formatClock(new Date(value));
  if (days === 1) return 'Yesterday';
  if (days < 7) return formatWeekday(value);
  return formatShortDate(value);
}

/**
 * Notifications: "Just now", "10 min ago", "2 h ago", "Yesterday", "Tue", "Last week", "06 Nov".
 * `style: "short"` → "10m ago", "2h ago" (artisan home); `"long"` → "10 minutes ago", "2 hours ago".
 */
export function formatAgo(value, { style = 'medium' } = {}) {
  const minutes = Math.floor((Date.now() - new Date(value)) / 60000);
  const days = daysAgo(value);
  if (days <= 0) {
    if (minutes < 1) return 'Just now';
    const [count, unit] = minutes < 60 ? [minutes, 'm'] : [Math.floor(minutes / 60), 'h'];
    if (style === 'short') return `${count}${unit} ago`;
    if (style === 'long') {
      const word = unit === 'm' ? 'minute' : 'hour';
      return `${count} ${word}${count === 1 ? '' : 's'} ago`;
    }
    return `${count} ${unit === 'm' ? 'min' : 'h'} ago`;
  }
  if (days === 1) return 'Yesterday';
  if (days < 7) return formatWeekday(value);
  if (days < 14) return 'Last week';
  return formatShortDate(value);
}

/** How long ago, as a compact tag: "5m", "2h", "3d". */
export function formatAge(value) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value)) / 60000));
  if (minutes < 60) return `${minutes}m`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)}h`;
  return `${Math.floor(minutes / (24 * 60))}d`;
}

/** Kobo → "₦380k", "₦1.24m" (chart labels). */
export function formatCurrencyShort(kobo) {
  const naira = kobo / 100;
  if (naira >= 1000000) return `₦${Number((naira / 1000000).toFixed(2))}m`;
  if (naira >= 1000) return `₦${Math.round(naira / 1000)}k`;
  return formatCurrency(kobo);
}

/** True when `value` is today. */
export const isTodayDate = (value) => daysAgo(value) <= 0;

/** "Bisi Cleaning Services" → "BC" (logo placeholder). */
export function initialsOf(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}
