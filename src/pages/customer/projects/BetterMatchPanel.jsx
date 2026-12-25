import { useState } from 'react';
import { ArrowLeft, ArrowRight, Pencil, RotateCw, Search } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button, Card, ChoiceCard, IconBadge, TextLink } from '@/components/ui';
import { ROUTES } from '@/routes/paths';
import { requestNewMatches } from '@/services/projectService';
import { projectToDraft, saveProjectDraft } from '@/utils/projectDraftStorage';
import { errorMessage } from '@/utils/errors';

/** Without `onBack` the back link goes to My projects. */
export default function BetterMatchPanel({ project, onBack, onRematched }) {
  const navigate = useNavigate();
  const [choice, setChoice] = useState('new-providers');
  const [state, setState] = useState({ working: false, error: '' });

  const handleContinue = async () => {
    if (choice === 'edit') {
      saveProjectDraft(projectToDraft(project));
      navigate(ROUTES.projectNewRequirements);
      return;
    }
    setState({ working: true, error: '' });
    try {
      await requestNewMatches(project.id);
      setState({ working: false, error: '' });
      onRematched();
    } catch (error) {
      setState({ working: false, error: errorMessage(error) });
    }
  };

  return (
    <Card
      rounded="xl"
      className="mx-auto mt-2 flex w-full max-w-150 flex-col items-center gap-5 p-6 text-center sm:mt-6"
    >
      <IconBadge icon={<Search />} tone="warning" round />
      <h2 className="text-3xl font-extrabold tracking-tight text-ink">Let’s find a better match</h2>
      <p className="text-lead">
        Pick one. We keep it to {project.matchCount} providers at a time so it stays easy to
        compare.
      </p>
      <div
        role="radiogroup"
        aria-label="How should we find a better match?"
        className="flex w-full flex-col gap-4 text-left"
      >
        <ChoiceCard
          name="better-match"
          value="new-providers"
          checked={choice === 'new-providers'}
          onChange={() => setChoice('new-providers')}
          icon={<RotateCw className="text-primary" />}
          title={`Send to ${project.matchCount} new providers`}
          description={`We skip the ${project.matchCount} you’ve seen and send your project to the next ${project.matchCount} best matches`}
        />
        <ChoiceCard
          name="better-match"
          value="edit"
          checked={choice === 'edit'}
          onChange={() => setChoice('edit')}
          icon={<Pencil className="text-primary" />}
          title="Edit requirements"
          description="Adjust budget, date or description and republish"
        />
      </div>
      {state.error && <p className="text-sm text-danger">{state.error}</p>}
      <Button fullWidth rightIcon={<ArrowRight />} loading={state.working} onClick={handleContinue}>
        Continue
      </Button>
      {onBack ? (
        <Button variant="ghost" leftIcon={<ArrowLeft />} onClick={onBack}>
          Back to providers
        </Button>
      ) : (
        <TextLink to={ROUTES.myProjects} leftIcon={<ArrowLeft />}>
          Back to my projects
        </TextLink>
      )}
    </Card>
  );
}
