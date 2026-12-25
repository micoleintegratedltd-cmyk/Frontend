import { useState } from 'react';
import { FileText, Film, Pencil, Send } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router';
import ProjectFlowStep from '@/components/projects/ProjectFlowStep';
import { Alert, Button, Card, DetailList, Spinner, TextLink } from '@/components/ui';
import { useCustomer } from '@/hooks/useCustomer';
import { useProjectDraft } from '@/hooks/useProjectDraft';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getSetupStatus } from '@/services/accountService';
import { publishProject } from '@/services/projectService';
import { addressOption } from '@/utils/addresses';
import { savePublishedProject } from '@/utils/projectDraftStorage';
import { attachmentSummary, dateTimeSummary } from '@/utils/projectSummary';
import SetupBlocker from './SetupBlocker';
import { errorMessage } from '@/utils/errors';

const find = (list, value) => list.find((item) => item.value === value);

function SummaryCard({ title, editTo, items, children }) {
  return (
    <Card rounded="xl" className="flex flex-col gap-5 p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lead font-bold text-ink">{title}</h2>
        <TextLink to={editTo} leftIcon={<Pencil />}>
          Edit
          <span className="sr-only"> {title.toLowerCase()}</span>
        </TextLink>
      </div>
      <DetailList items={items} />
      {children}
    </Card>
  );
}

/** The draft's files: photo previews, an icon and the name for videos and documents. */
function FileThumbnails({ media }) {
  return (
    <ul className="flex flex-wrap gap-2.5" aria-label="Files attached">
      {media.map((item) => (
        <li key={item.id} className="relative">
          {item.kind === 'image' && item.url ? (
            <img src={item.url} alt={item.name} className="h-18 w-24 rounded-md object-cover" />
          ) : (
            <span className="flex h-18 w-24 flex-col items-center justify-center gap-1 rounded-md bg-primary-soft px-2 text-primary">
              {item.kind === 'video' ? (
                <Film className="size-5" />
              ) : (
                <FileText className="size-5" />
              )}
              <span className="w-full truncate text-center text-footer text-ink">{item.name}</span>
            </span>
          )}
          {item.uploading && (
            <span className="absolute inset-0 flex items-center justify-center rounded-md bg-ink/40 text-white">
              <Spinner size="sm" />
              <span className="sr-only">Uploading {item.name}</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Post a project, step 3 — review everything, finish setup if needed, then publish. */
export default function ProjectReviewPage() {
  const { draft, options, update, media, uploading, voice, addAddress, reset } = useProjectDraft();
  const { refreshShell } = useCustomer();
  const navigate = useNavigate();
  const [state, setState] = useState({ publishing: false, error: '' });
  const { data: setup, error: setupError, reload: reloadSetup } = useServiceData(getSetupStatus);

  if (!draft.title) return <Navigate to={ROUTES.projectNew} replace />;
  if (!draft.address || !draft.date) return <Navigate to={ROUTES.projectNewRequirements} replace />;

  const blocked = setup ? !setup.readyToPost : !setupError;
  const count = (kind) => media.filter((item) => item.kind === kind).length;
  const attachments = {
    photos: count('image'),
    videos: count('video'),
    documents: count('document'),
    voiceNotes: voice ? 1 : 0,
  };

  const setupChanged = () => {
    reloadSetup();
    refreshShell();
  };

  const handlePublish = async () => {
    setState({ publishing: true, error: '' });
    try {
      const project = await publishProject({ details: draft, media, voiceNote: voice });
      savePublishedProject(project);
      navigate(ROUTES.projectNewPublished); // clears the draft
    } catch (error) {
      setState({ publishing: false, error: errorMessage(error) });
      if (error.code === 'setup_incomplete') reloadSetup();
    }
  };

  const handleCancel = () => {
    reset();
    navigate(ROUTES.dashboard);
  };

  let hint = '';
  if (blocked) hint = setup ? 'Finish setting up to publish.' : 'Checking your account…';
  else if (uploading) hint = 'Your files are still uploading.';

  return (
    <ProjectFlowStep
      step={3}
      title="Review and publish"
      intro="We send it to the 4 best providers for this job, so you only compare a few good quotes."
      aside={
        <Card rounded="xl" className="flex flex-col gap-4 p-6">
          <h2 className="text-lead font-bold text-ink">Ready to publish?</h2>
          <p>
            We pick the 4 best-matched providers near you, using rating, distance and price, and ask
            them to quote. Most reply within 30 minutes.
          </p>
          {state.error && (
            <Alert variant="danger" title="We couldn’t publish your project">
              {state.error}
            </Alert>
          )}
          <Button
            fullWidth
            leftIcon={<Send />}
            loading={state.publishing}
            disabled={blocked || uploading}
            onClick={handlePublish}
          >
            Publish project
          </Button>
          {hint && <p className="-mt-2 text-center text-sm text-muted">{hint}</p>}
          <Button variant="secondary" fullWidth disabled={state.publishing} onClick={handleCancel}>
            Cancel
          </Button>
        </Card>
      }
    >
      <div className="flex flex-col gap-5">
        {setup && !setup.readyToPost && (
          <SetupBlocker
            setup={setup}
            firstAddress={options.addresses.length === 0}
            onAddressSaved={(address) => {
              const option = addressOption(address);
              addAddress(option);
              if (!find(options.addresses, draft.address)) update({ address: option.value });
              setupChanged();
            }}
            onPhoneVerified={setupChanged}
          />
        )}
        {setupError && (
          <Alert variant="warning" title="We couldn’t check your account setup">
            Something went wrong checking it. You can still try to publish.
          </Alert>
        )}
        <SummaryCard
          title="Project details"
          editTo={ROUTES.projectNew}
          items={[
            { label: 'Category', value: find(options.categories, draft.category)?.label },
            { label: 'Title', value: draft.title },
            {
              label: 'Description',
              value: <span className="line-clamp-2">{draft.description}</span>,
            },
          ]}
        />
        <SummaryCard
          title="Requirements & media"
          editTo={ROUTES.projectNewRequirements}
          items={[
            { label: 'Address', value: find(options.addresses, draft.address)?.area },
            {
              label: 'Date & time',
              value: dateTimeSummary(draft.date, find(options.times, draft.time)?.short),
            },
            { label: 'Budget', value: find(options.budgets, draft.budget)?.label ?? 'Not set' },
            { label: 'Attachments', value: attachmentSummary(attachments) },
          ]}
        >
          {media.length > 0 && <FileThumbnails media={media} />}
        </SummaryCard>
      </div>
    </ProjectFlowStep>
  );
}
