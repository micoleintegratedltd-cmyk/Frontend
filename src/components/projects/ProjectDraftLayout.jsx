import PageLoader from '@/components/layout/PageLoader';
import SuspenseOutlet from '@/components/layout/SuspenseOutlet';
import { LoadError } from '@/components/ui';
import ProjectDraftProvider from '@/context/ProjectDraftProvider';
import { useProjectDraft } from '@/hooks/useProjectDraft';

function DraftContent() {
  const { loading, error } = useProjectDraft();

  if (error) {
    return <LoadError title="We couldn’t load the project form" error={error} />;
  }
  if (loading) return <PageLoader />;
  return <SuspenseOutlet />;
}

/** Route layout for /projects/new/*: shares the draft between the steps. */
export default function ProjectDraftLayout() {
  return (
    <ProjectDraftProvider>
      <DraftContent />
    </ProjectDraftProvider>
  );
}
