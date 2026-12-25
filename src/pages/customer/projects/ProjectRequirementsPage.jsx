import { useState } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Clock, Mic } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router';
import AddressSelect from '@/components/location/AddressSelect';
import MediaPicker from '@/components/projects/MediaPicker';
import ProjectFlowStep from '@/components/projects/ProjectFlowStep';
import { Button, Card, Chip, Input, Select, TextLink } from '@/components/ui';
import { useProjectDraft } from '@/hooks/useProjectDraft';
import { ROUTES } from '@/routes/paths';
import { hasErrors } from '@/utils/validation';

const today = () => new Date().toLocaleDateString('en-CA'); // "YYYY-MM-DD" in local time

function validate(draft, uploading) {
  return {
    address: draft.address ? '' : 'Choose where the work is, or add a new address',
    date: !draft.date ? 'Choose a date' : draft.date < today() ? 'Choose a date from today on' : '',
    time: draft.time ? '' : 'Choose a time of day',
    media: uploading ? 'Wait for your files to finish uploading' : '',
  };
}

/** Post a project, step 2 — address, date, time, budget and media. */
export default function ProjectRequirementsPage() {
  const { draft, options, update, media, setMedia, mediaError, uploading, addAddress } =
    useProjectDraft();
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});

  if (!draft.title) return <Navigate to={ROUTES.projectNew} replace />;

  const set = (changes) => {
    update(changes);
    setErrors((current) => ({
      ...current,
      ...Object.fromEntries(Object.keys(changes).map((key) => [key, ''])),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validate(draft, uploading);
    setErrors(nextErrors);
    if (!hasErrors(nextErrors)) navigate(ROUTES.projectNewReview);
  };

  return (
    <ProjectFlowStep
      step={2}
      title="Requirements and media"
      intro="Where, when and how much. Photos help providers quote accurately."
      aside={
        <Link
          to={ROUTES.projectNewVoice}
          className="flex items-center gap-3 rounded-lg bg-primary-soft p-3.5 transition-colors hover:bg-primary/10"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-white">
            <Mic className="size-4.5" aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span className="font-bold text-primary">Add details by voice</span>
            <span className="text-sm">Describe access, parking or anything else</span>
          </span>
        </Link>
      }
    >
      <Card
        as="form"
        rounded="xl"
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 p-6"
      >
        <AddressSelect
          addresses={options.addresses}
          value={draft.address}
          onChange={(address) => set({ address })}
          onAdded={addAddress}
          error={errors.address}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Preferred date"
            type="date"
            leftIcon={<CalendarDays />}
            min={today()}
            value={draft.date}
            onChange={(event) => set({ date: event.target.value })}
            error={errors.date}
          />
          <Select
            label="Preferred time"
            placeholder="Choose a time"
            leftIcon={<Clock />}
            options={options.times}
            value={draft.time}
            onChange={(event) => set({ time: event.target.value })}
            error={errors.time}
          />
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-label text-ink">Budget preference</legend>
          <div className="flex flex-wrap gap-2.5">
            {options.budgets.map((budget) => (
              <Chip
                key={budget.value}
                selected={draft.budget === budget.value}
                onClick={() => set({ budget: budget.value })}
              >
                {budget.label}
              </Chip>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
          <MediaPicker
            media={media}
            onChange={(next) => {
              setMedia(next);
              setErrors((current) => ({ ...current, media: '' }));
            }}
            upload="projectAttachment"
          />
          {(mediaError || errors.media) && (
            <p role="alert" className="text-sm text-danger">
              {mediaError || errors.media}
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse items-center justify-between gap-4 sm:flex-row">
          <TextLink to={ROUTES.projectNew} leftIcon={<ArrowLeft />}>
            Back
          </TextLink>
          <Button type="submit" rightIcon={<ArrowRight />}>
            Review project
          </Button>
        </div>
      </Card>
    </ProjectFlowStep>
  );
}
