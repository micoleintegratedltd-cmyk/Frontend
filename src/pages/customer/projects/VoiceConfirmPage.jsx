import { CircleCheck, Mic, Pencil, ShieldCheck } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router';
import ProjectFlowStep from '@/components/projects/ProjectFlowStep';
import VoiceNotePlayer from '@/components/voice/VoiceNotePlayer';
import { Alert, Button, Card, DetailList, StatusPill } from '@/components/ui';
import { useProjectDraft } from '@/hooks/useProjectDraft';
import { ROUTES } from '@/routes/paths';

const labelOf = (list, value) => list.find((item) => item.value === value);

/** "2026-11-08" → "Saturday, 08 Nov" */
function longDay(value) {
  const date = new Date(`${value}T00:00`);
  const weekday = date.toLocaleDateString('en-GB', { weekday: 'long' });
  return `${weekday}, ${date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}`;
}

/** Check what Mico understood from the voice note. */
export default function VoiceConfirmPage() {
  const { draft, options, update, voice } = useProjectDraft();
  const navigate = useNavigate();

  if (!voice) return <Navigate to={ROUTES.projectNewVoice} replace />;

  const { details } = voice;
  const address = labelOf(options.addresses, details.address ?? draft.address);

  const applyAndGo = (next) => {
    update({
      category: details.category ?? draft.category,
      title: details.title ?? draft.title,
      description: details.description ?? draft.description,
      address: details.address ?? draft.address,
      date: details.date ?? draft.date,
      budget: details.budget ?? draft.budget,
    });
    navigate(next);
  };

  return (
    <ProjectFlowStep
      step={1}
      title="Is this right?"
      intro={`We translated your voice note from ${voice.language}. Check the details before you continue.`}
      aside={
        <Card rounded="xl" className="flex flex-col gap-4 p-6">
          <h2 className="text-lead font-bold text-ink">Your voice note</h2>
          <VoiceNotePlayer url={voice.url} seconds={voice.seconds} />
          <p className="text-sm text-muted">Providers will also hear your original voice note.</p>
        </Card>
      }
    >
      <Card rounded="xl" className="flex flex-col gap-5 p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lead font-bold text-ink">What we understood</h2>
          <StatusPill tone="success">Filled by AI</StatusPill>
        </div>

        <Alert variant="info" title="Filled in by Mico from your voice note" icon={<ShieldCheck />}>
          Mico picked the category, wrote the project title and turned your {voice.language} voice
          note into a clear description. Check them, then edit or record again.
        </Alert>

        <DetailList
          className="border-b border-border pb-5"
          items={[
            {
              label: 'Category',
              value: labelOf(options.categories, details.category)?.label ?? 'Not mentioned',
            },
            { label: 'Title', value: details.title ?? 'Not mentioned' },
            { label: 'Location', value: address?.area ?? 'Not mentioned' },
            {
              label: 'Preferred date',
              value: details.date ? longDay(details.date) : 'Not mentioned',
            },
            {
              label: 'Budget',
              value: labelOf(options.budgets, details.budget)?.label ?? 'Not mentioned',
            },
          ]}
        />

        <div className="flex flex-col gap-3">
          <h3 className="font-semibold text-ink">Description</h3>
          <p>{details.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            leftIcon={<CircleCheck />}
            onClick={() => applyAndGo(ROUTES.projectNewRequirements)}
          >
            Confirm details
          </Button>
          <Button
            variant="secondary"
            leftIcon={<Pencil />}
            onClick={() => applyAndGo(ROUTES.projectNew)}
          >
            Edit in form
          </Button>
          <Button to={ROUTES.projectNewVoice} variant="ghost" leftIcon={<Mic />}>
            Record again
          </Button>
        </div>
      </Card>
    </ProjectFlowStep>
  );
}
