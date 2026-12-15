// Mock JSON writes dates relative to now ("today+2", "today-1T08:00", "now-10m", "now+22h");
// withMockDates() turns them into local ISO strings.
const PATTERN = /^today([+-]\d+)?(T\d{2}:\d{2})?$/;
const AGO_PATTERN = /^now([+-])(\d+)([mh])$/;

/** Local "YYYY-MM-DD", `days` from today. */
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

/** Providers work Mon–Sat, so a Sunday moves to Monday. */
export function skipSunday(value) {
  const [day, time] = value.split('T');
  const date = new Date(`${day}T12:00`);
  if (date.getDay() === 0) date.setDate(date.getDate() + 1);
  return `${date.toLocaleDateString('en-CA')}T${time}`;
}

/** Date → local "YYYY-MM-DDTHH:MM". */
export function toMockIso(date) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.toLocaleDateString('en-CA')}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export const minutesAgo = (minutes) => toMockIso(new Date(Date.now() - minutes * 60000));
