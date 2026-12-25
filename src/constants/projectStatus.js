/** Project status → label and StatusPill tone (dashboard). */
export const PROJECT_STATUS = {
  'providers-interested': { label: 'Providers interested', tone: 'primary' },
  'finding-providers': { label: 'Finding providers', tone: 'neutral' },
  'quote-pending': { label: 'Quote pending', tone: 'warning' },
  booked: { label: 'Booked', tone: 'success' },
  'in-progress': { label: 'In progress', tone: 'primary' },
  closed: { label: 'Closed', tone: 'warning' },
  completed: { label: 'Completed', tone: 'success' },
};

/** Still looking for a provider: can be edited, and new visits can be booked. */
export const isOpenProject = (project) =>
  ['providers-interested', 'finding-providers', 'quote-pending'].includes(project.status);
