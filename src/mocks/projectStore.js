import projectsJson from './projects.json';
import searchMock from './search.json';
import { withMockDates } from './mockDates';
import { getMockState, setMockState } from './mockState';
import { mockAddresses } from './addressStore';
import { addressOption } from '@/utils/addresses';

// Resolved once per page load: "today+2" dates become real dates.
export const projectsMock = withMockDates(projectsJson);
const { options } = projectsMock;

const labelOf = (list, value) => list.find((item) => item.value === value)?.label;
const savedProjects = () => getMockState().projects ?? {};

/** Adds the category label, time label and address. A typed address is used as it is. */
export function withLabels(project) {
  const address =
    options.addresses.find((item) => item.value === project.address) ??
    mockAddresses()
      .map(addressOption)
      .find((item) => item.value === project.address);
  const typed = project.address ?? '';
  return {
    ...project,
    categoryLabel:
      labelOf(options.categories, project.category) ??
      searchMock.categories.find((item) => item.id === project.category)?.label ??
      '',
    timeLabel: options.times.find((item) => item.value === project.time)?.short ?? '',
    area: address ? address.area.split(',')[0] : typed.split(',').pop().trim(),
    addressLabel: address?.label ?? typed,
  };
}

export const findMockProject = (id) =>
  savedProjects()[id] ?? projectsMock.projects.find((project) => project.id === id);

export const saveMockProject = (project) =>
  setMockState({ projects: { ...savedProjects(), [project.id]: project } });

export const setMockProjectStatus = (id, status) =>
  saveMockProject({ ...findMockProject(id), status });

export const newMockProjectId = () => `PRJ-${Math.floor(5000 + Math.random() * 4000)}`;

/** Every project with labels, newest first. */
export function allMockProjects() {
  const saved = savedProjects();
  const published = Object.values(saved)
    .filter((project) => !projectsMock.projects.some((item) => item.id === project.id))
    .reverse();
  const samples = projectsMock.projects.map((project) => saved[project.id] ?? project);
  return [...published, ...samples].map(withLabels);
}
