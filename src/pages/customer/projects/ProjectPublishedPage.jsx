import { useEffect } from 'react';
import { CircleCheck } from 'lucide-react';
import { generatePath, Navigate } from 'react-router';
import { Button, ResultCard, StatusPill } from '@/components/ui';
import { PROJECT_STATUS } from '@/constants/projectStatus';
import { useProjectDraft } from '@/hooks/useProjectDraft';
import { ROUTES } from '@/routes/paths';
import { readPublishedProject } from '@/utils/projectDraftStorage';

/** "Your project is live" after publishing. */
export default function ProjectPublishedPage() {
  const { reset } = useProjectDraft();
  const project = readPublishedProject();

  // The project is published: start the next one from a blank form.
  useEffect(() => reset(), [reset]);

  if (!project) return <Navigate to={ROUTES.dashboard} replace />;

  const status = PROJECT_STATUS[project.status];

  return (
    <ResultCard
      icon={<CircleCheck />}
      tone="success"
      title="Your project is live"
      items={[
        { label: 'Project', value: project.title },
        { label: 'Sent to', value: `Your ${project.matchCount} best matches` },
        { label: 'Quotes so far', value: `${project.quotesSoFar} of ${project.matchCount}` },
        { label: 'Status', value: <StatusPill tone={status.tone}>{status.label}</StatusPill> },
      ]}
      actions={
        <Button to={generatePath(ROUTES.project, { id: project.id })} fullWidth>
          See your matched providers
        </Button>
      }
    >
      We sent your project to the {project.matchCount} best providers near you. You’ll be notified
      as providers accept. Then you book a site visit and get a quote after it.
    </ResultCard>
  );
}
