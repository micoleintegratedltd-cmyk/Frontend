import { useState } from 'react';
import { ArrowRight, CircleCheck, Mic } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import ProjectFlowStep from '@/components/projects/ProjectFlowStep';
import { Button, Card, Input, Select, Textarea } from '@/components/ui';
import VoiceTypingButton from '@/components/voice/VoiceTypingButton';
import { CATEGORY_ICONS, DEFAULT_CATEGORY_ICON } from '@/constants/categories';
import { useProjectDraft } from '@/hooks/useProjectDraft';
import { ROUTES } from '@/routes/paths';
import { hasErrors } from '@/utils/validation';

const TIPS = [
  'Say where the problem is and how long it has been happening',
  'Mention brands or sizes if you know them',
  'Add photos in the next step',
];

function validate(draft) {
  const description = draft.description.trim();
  return {
    category: draft.category ? '' : 'Choose a category',
    title: draft.title.trim() ? '' : 'Give your project a short title',
    description: !description
      ? 'Describe the work you need done'
      : description.length < 20
        ? 'Add a little more detail (at least 20 characters)'
        : '',
  };
}

function Tips() {
  return (
    <Card rounded="xl" className="flex flex-col gap-4 p-6">
      <h2 className="text-lead font-bold text-ink">Tips for better matches</h2>
      <ul className="flex flex-col gap-2.5">
        {TIPS.map((tip) => (
          <li key={tip} className="flex gap-2.5">
            <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
            {tip}
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** Post a project, step 1 — category, title and description (typed). */
export default function ProjectDetailsPage() {
  const { draft, options, update, reset } = useProjectDraft();
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});

  const set = (field) => (event) => {
    update({ [field]: event.target.value });
    setErrors((current) => ({ ...current, [field]: '' }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validate(draft);
    setErrors(nextErrors);
    if (!hasErrors(nextErrors)) navigate(ROUTES.projectNewRequirements);
  };

  const handleCancel = () => {
    reset();
    navigate(ROUTES.dashboard);
  };

  return (
    <ProjectFlowStep
      step={1}
      title="Describe your project"
      intro="Tell providers what you need. Type it, or use your voice."
      aside={<Tips />}
    >
      <Card
        as="form"
        rounded="xl"
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 p-6"
      >
        <Link
          to={ROUTES.projectNewVoice}
          className="flex items-center gap-3 rounded-lg bg-primary-soft p-3.5 transition-colors hover:bg-primary/10"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-white">
            <Mic className="size-4.5" aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span className="font-bold text-primary">Use voice instead</span>
            <span className="text-sm">
              English, Pidgin, Yoruba, Igbo or Hausa. Typing still works.
            </span>
          </span>
        </Link>

        <Select
          label="Category"
          placeholder="Choose a category"
          leftIcon={CATEGORY_ICONS[draft.category] ?? DEFAULT_CATEGORY_ICON}
          options={options.categories}
          value={draft.category}
          onChange={set('category')}
          error={errors.category}
        />
        <Input
          label="Project title"
          placeholder="Fix leaking kitchen sink"
          value={draft.title}
          onChange={set('title')}
          error={errors.title}
          maxLength={80}
        />
        <Textarea
          label="Describe the work"
          placeholder="The pipe under my kitchen sink leaks whenever the tap runs…"
          value={draft.description}
          onChange={set('description')}
          error={errors.description}
          rows={4}
          action={
            <VoiceTypingButton
              label="Describe the work"
              value={draft.description}
              onText={(description) => {
                update({ description });
                setErrors((current) => ({ ...current, description: '' }));
              }}
            />
          }
        />

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={handleCancel}>
            Cancel
          </Button>
          <Button type="submit" rightIcon={<ArrowRight />}>
            Continue
          </Button>
        </div>
      </Card>
    </ProjectFlowStep>
  );
}
