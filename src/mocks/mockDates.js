/**
 * Mock JSON writes dates relative to today, so sample data never goes stale:
 * "today" → "2026-12-09", "today+2" → two days ahead, "today-1T08:00" → yesterday at 08:00,
 * "now-10m" → ten minutes ago, "now-2h" → two hours ago, "now+22h" → in 22 hours.
 * Services call withMockDates(data) in mock mode to turn them into ISO local dates.
 */
const PATTERN = /^today([+-]\d+)?(T\d{2}:\d{2})?$/;
const AGO_PATTERN = /^now([+-])(\d+)([mh])$/;

/** Local "YYYY-MM-DD" for today + `days`. */
export function mockDay(days = 0) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString('en-CA');
}

export function withMockDates(value) {
  if (typeof value === 'string') {
    const ago = AGO_PATTERN.exec(value);
    if (ago) {
      const minutes = Number(ago[2]) * (ago[3] === 'h' ? 60 : 1);
      return minutesAgo(ago[1] === '-' ? minutes : -minutes);
    }
    const match = PATTERN.exec(value);
    return match ? `${mockDay(Number(match[1] ?? 0))}${match[2] ?? ''}` : value;
  }
  if (Array.isArray(value)) return value.map(withMockDates);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withMockDates(v)]));
  }
  return value;
}

/** Providers work Mon–Sat: "YYYY-MM-DDTHH:MM" on a Sunday moves to the Monday. */
export function skipSunday(value) {
  const [day, time] = value.split('T');
  const date = new Date(`${day}T12:00`);
  if (date.getDay() === 0) date.setDate(date.getDate() + 1);
  return `${date.toLocaleDateString('en-CA')}T${time}`;
}

/** Date → local "YYYY-MM-DDTHH:MM" (the shape mock data uses). */
export function toMockIso(date) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.toLocaleDateString('en-CA')}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Local "YYYY-MM-DDTHH:MM" for `minutes` ago. */
export const minutesAgo = (minutes) => toMockIso(new Date(Date.now() - minutes * 60000));
