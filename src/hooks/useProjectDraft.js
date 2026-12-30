import { useContext } from 'react';
import { ProjectDraftContext } from '@/context/projectDraftContext';

/** Media items have a `key` once uploaded; `mediaError` says why one didn’t. */
export function useProjectDraft() {
  const value = useContext(ProjectDraftContext);
  if (!value) throw new Error('useProjectDraft must be used inside <ProjectDraftProvider>.');
  return value;
}
