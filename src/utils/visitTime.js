/** "Wed, 28 Oct 2026" */
export function visitDate(value) {
  const date = new Date(value);
  const weekday = date.toLocaleDateString('en-GB', { weekday: 'short' });
  return `${weekday}, ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`;
}
