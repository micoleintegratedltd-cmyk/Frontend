/** "amaka@example.com" → "a•••••a@example.com" */
export function maskEmail(email) {
  const [local, domain] = email.split('@');
  if (!domain || local.length < 2) return email;
  return `${local[0]}•••••${local[local.length - 1]}@${domain}`;
}

/** 582 → "9:42" */
export function formatTimer(totalSeconds, { padMinutes = false } = {}) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${padMinutes ? String(minutes).padStart(2, '0') : minutes}:${seconds}`;
}

/** Date → "09:41" */
export function formatClock(date) {
  return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

/** Amounts are kobo (₦1 = 100 kobo): 8500000 → "₦85,000". */
export function formatCurrency(kobo) {
  const naira = Math.round(kobo) / 100;
  const decimals = Number.isInteger(naira) ? 0 : 2;
  return `₦${naira.toLocaleString('en-NG', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

/** "2026-11-08T09:00" → "Sat 08 Nov" */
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

/** "2026-11-08T09:00" → "9 AM" */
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

/** 38 → "0:38" */
export function formatDuration(totalSeconds) {
  return formatTimer(Math.max(0, Math.round(totalSeconds)));
}

/** "2026-11-06T10:00" → "Thu 06 Nov, 10 AM" */
export function formatDayHour(value, separator = ', ') {
  return `${formatDay(value)}${separator}${formatHour(value)}`;
}

const isToday = (value) => new Date(value).toDateString() === new Date().toDateString();

/** "Today, 6 PM", or "10 Nov" on another day. */
export function formatExpiry(value) {
  if (isToday(value)) return `Today, ${formatHour(value)}`;
  return new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

/** "Today, 4:10 PM", or "Thu 06 Nov, 4:10 PM" on another day. */
export function formatMoment(value) {
  return `${isToday(value) ? 'Today' : formatDay(value)}, ${formatTime(value)}`;
}

/** "2026-11-06T10:00" → "06 Nov" */
export function formatShortDate(value) {
  return new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

/** 176 → "2 h 56 min" */
export function formatMinutes(total) {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return hours ? `${hours} h ${minutes} min` : `${minutes} min`;
}

const DAY_MS = 86400000;
/** Calendar days since `value` (0 = today). */
const daysAgo = (value) => {
  const day = new Date(value);
  day.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((today - day) / DAY_MS);
};

/** "16:42" today, "Yesterday", "Tue" this week, else "06 Nov". */
export function formatRecent(value) {
  const days = daysAgo(value);
  if (days <= 0) return formatClock(new Date(value));
  if (days === 1) return 'Yesterday';
  if (days < 7) return formatWeekday(value);
  return formatShortDate(value);
}

/** Chat day separators: "Today", "Yesterday" or "Mon 21 Dec". */
export function dayLabel(value) {
  const days = daysAgo(value);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return new Date(value).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

/** "Just now", "10 min ago", "Yesterday", "Tue", "Last week", "06 Nov"; `style` "short" → "10m ago". */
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

/** "5m", "2h", "3d" */
export function formatAge(value) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value)) / 60000));
  if (minutes < 60) return `${minutes}m`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)}h`;
  return `${Math.floor(minutes / (24 * 60))}d`;
}

/** Kobo → "₦380k", "₦1.24m" */
export function formatCurrencyShort(kobo) {
  const naira = kobo / 100;
  if (naira >= 1000000) return `₦${Number((naira / 1000000).toFixed(2))}m`;
  if (naira >= 1000) return `₦${Math.round(naira / 1000)}k`;
  return formatCurrency(kobo);
}

export const isTodayDate = (value) => daysAgo(value) <= 0;

/** "Bisi Cleaning Services" → "BC" */
export function initialsOf(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

// API ids (UUIDs) show their last 8 characters.
export const shortId = (id = '') => (/^[0-9a-f-]{36}$/i.test(id) ? id.slice(-8).toUpperCase() : id);

/** Nigerian mobile as +234… (accepts 0701…, 234…, +234…); null if it isn’t one. */
export function toNigerianPhone(phone) {
  const local = (phone ?? '').replace(/\D/g, '').replace(/^234/, '').replace(/^0/, '');
  return /^[789][01]\d{8}$/.test(local) ? `+234${local}` : null;
}

/** "08031234567" or "+2348031234567" → "+234 803 ••• 4567" ('' when there's no number). */
export function maskPhone(phone) {
  const digits = (phone ?? '').replace(/\D/g, '');
  if (!digits) return '';
  return `+234 ${digits.replace(/^(234|0)/, '').slice(0, 3)} ••• ${digits.slice(-4)}`;
}
