/** The voice recording stays in memory only. */
const DRAFT_KEY = 'askmico_project_draft';
const MEDIA_KEY = 'askmico_project_media';
const PUBLISHED_KEY = 'askmico_project_published';

const read = (key) => {
  try {
    return JSON.parse(sessionStorage.getItem(key));
  } catch {
    return null;
  }
};

export const readProjectDraft = () => read(DRAFT_KEY) ?? {};
export const saveProjectDraft = (draft) => sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
export const clearProjectDraft = () => {
  sessionStorage.removeItem(DRAFT_KEY);
  sessionStorage.removeItem(MEDIA_KEY);
};

/** Uploaded files: [{ id, key, name, kind, size, url (a small preview for photos) }]. */
export const readProjectMedia = () => read(MEDIA_KEY) ?? [];
export function saveProjectMedia(media) {
  const uploaded = media
    .filter((item) => item.key)
    .map(({ id, key, name, kind, size, preview }) => ({ id, key, name, kind, size, url: preview }));
  try {
    sessionStorage.setItem(MEDIA_KEY, JSON.stringify(uploaded));
  } catch {
    // Storage full: the files stay in memory for this visit.
  }
}

export const readPublishedProject = () => read(PUBLISHED_KEY);
export const savePublishedProject = (project) =>
  sessionStorage.setItem(PUBLISHED_KEY, JSON.stringify(project));

/** Fields of a saved project that the Post a project forms edit ("Edit project"). */
export function projectToDraft(project) {
  const { id, category, title, description, address, date, time, budget } = project;
  return { editingId: id, category, title, description, address, date, time, budget };
}
