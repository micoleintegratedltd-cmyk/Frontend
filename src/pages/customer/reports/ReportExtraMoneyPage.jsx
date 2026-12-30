import { useId, useState } from 'react';
import { CircleAlert, Lock, Upload, X } from 'lucide-react';
import { generatePath, useNavigate } from 'react-router';
import VoiceTypingButton from '@/components/voice/VoiceTypingButton';
import {
  Alert,
  Breadcrumbs,
  Button,
  Card,
  ChoiceCard,
  CurrencyInput,
  DetailList,
  Textarea,
} from '@/components/ui';
import { ROUTES } from '@/routes/paths';
import { reportExtraMoney } from '@/services/disputeService';
import { formatCurrency } from '@/utils/format';
import { jobUrl } from '@/utils/jobLinks';
import JobGate from '../jobs/JobGate';
import { useUploadRules } from '@/hooks/useUploadRules';
import { uploadError } from '@/utils/uploadRules';
import { errorMessage } from '@/utils/errors';

const HOW = [
  { value: 'in-person', title: 'In person' },
  { value: 'phone', title: 'Phone call' },
  { value: 'chat', title: 'Chat' },
  { value: 'transfer', title: 'Asked for a transfer' },
];

const PAID = [
  { value: 'no', title: 'No, I have not paid it' },
  { value: 'yes', title: 'Yes, I paid it' },
];

const REPORTABLE = [
  'upcoming',
  'in-progress',
  'change-requested',
  'top-up-due',
  'awaiting-confirmation',
  'stopped',
];

/** Radio cards with the dot on the right. */
function Choices({ label, name, options, value, onChange }) {
  return (
    <fieldset className="flex flex-col gap-2.5">
      <legend className="mb-2.5 text-label text-ink">{label}</legend>
      {options.map((option) => (
        <ChoiceCard
          key={option.value}
          name={name}
          value={option.value}
          title={option.title}
          dotSide="right"
          checked={value === option.value}
          onChange={() => onChange(option.value)}
        />
      ))}
    </fieldset>
  );
}

/** One-line upload for photos, screenshots or a voice note; lists what was picked. */
function EvidenceFiles({ files, onChange }) {
  const inputId = useId();
  const rules = useUploadRules('disputeFile');
  const [error, setError] = useState('');
  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-label text-ink">Photos, screenshots or a voice note</span>
      <label
        htmlFor={inputId}
        className="flex h-13 cursor-pointer items-center gap-3 rounded-md border border-border bg-white px-4 text-ink focus-within:border-primary hover:border-primary"
      >
        <Upload className="size-5 shrink-0 text-muted" aria-hidden="true" />
        Upload files (optional, but helps us act faster)
        <input
          id={inputId}
          type="file"
          multiple
          accept={[...rules.contentTypes, 'audio/*'].join(',')}
          className="sr-only"
          onChange={(event) => {
            const picked = Array.from(event.target.files);
            event.target.value = '';
            // Voice notes are allowed here; photos follow the API's upload limits.
            const errors = picked
              .filter((file) => !file.type.startsWith('audio/'))
              .map((file) => uploadError(file, rules))
              .filter(Boolean);
            setError(errors[0] ?? '');
            const ok = picked.filter(
              (file) => file.type.startsWith('audio/') || !uploadError(file, rules),
            );
            onChange([...files, ...ok].slice(0, 10));
          }}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      {files.length > 0 && (
        <ul className="flex flex-col gap-2">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex items-center gap-3 rounded-md bg-surface px-4 py-2.5 text-sm text-ink"
            >
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                onClick={() => onChange(files.filter((_, other) => other !== index))}
                className="cursor-pointer text-muted hover:text-ink"
              >
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ReportExtraMoney({ job }) {
  const navigate = useNavigate();
  const { name, shortName } = job.provider;
  const [step, setStep] = useState(1);
  const [values, setValues] = useState({
    who: 'provider',
    amount: '',
    how: 'in-person',
    description: '',
    paid: 'no',
  });
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ sending: false, error: '' });
  const update = (key) => (value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: '' }));
  };

  const handleContinue = () => {
    const next = {
      amount: Number(values.amount) > 0 ? '' : 'Enter the extra amount they asked for',
      description: values.description.trim() ? '' : 'Tell us what happened',
    };
    setErrors(next);
    if (!next.amount && !next.description) {
      setStep(2);
      window.scrollTo(0, 0);
    }
  };

  const handleSend = async () => {
    setState({ sending: true, error: '' });
    try {
      const report = await reportExtraMoney({
        jobId: job.id,
        who: values.who,
        amount: Number(values.amount),
        how: values.how,
        description: values.description.trim(),
        files,
        paid: values.paid === 'yes',
      });
      navigate(generatePath(ROUTES.reportSent, { id: report.id }), { replace: true });
    } catch (error) {
      setState({ sending: false, error: errorMessage(error) });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs
        items={[{ label: 'My projects', to: ROUTES.myProjects }, { label: job.service }]}
      />
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl sm:text-h1">Report extra money</h1>
        <p className="text-lead text-muted">
          {step === 1 ? 'Step 1 of 2 · What happened' : 'Step 2 of 2 · Evidence'}
        </p>
      </div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          {step === 1 ? (
            <>
              <Choices
                label="Who asked?"
                name="who"
                value={values.who}
                onChange={update('who')}
                options={[
                  { value: 'provider', title: `${name} (the provider)` },
                  { value: 'staff', title: 'Someone working for the provider' },
                ]}
              />
              <CurrencyInput
                label="Extra amount asked"
                prefix
                value={values.amount}
                onChange={update('amount')}
                error={errors.amount}
              />
              <Choices
                label="How did they ask?"
                name="how"
                value={values.how}
                onChange={update('how')}
                options={HOW}
              />
              <Textarea
                label="What happened?"
                placeholder="Say what they asked for and when"
                value={values.description}
                onChange={(event) => update('description')(event.target.value)}
                error={errors.description}
                action={
                  <VoiceTypingButton
                    label="What happened?"
                    value={values.description}
                    onText={update('description')}
                  />
                }
              />
            </>
          ) : (
            <>
              <Card rounded="lg" className="flex flex-col gap-2 p-4">
                <span className="text-overline text-muted uppercase">Approved on AskMico</span>
                <DetailList
                  items={[
                    { label: 'Quote', value: `#${job.quote.id} · version ${job.quote.version}` },
                    { label: 'Approved total', value: formatCurrency(job.amount), strong: true },
                    {
                      label: 'In escrow',
                      value: <span className="text-success">{formatCurrency(job.amount)}</span>,
                      strong: true,
                    },
                  ]}
                />
              </Card>
              <EvidenceFiles files={files} onChange={setFiles} />
              <Choices
                label="Did you pay the extra money?"
                name="paid"
                value={values.paid}
                onChange={update('paid')}
                options={PAID}
              />
            </>
          )}
        </div>
        <aside className="flex flex-col gap-4 lg:w-95">
          {step === 1 ? (
            <>
              <Alert variant="danger" icon={<Lock />} title="Private report">
                This report goes to the AskMico Admin team only. {shortName} does not see it.
              </Alert>
              <Button fullWidth onClick={handleContinue}>
                Continue
              </Button>
            </>
          ) : (
            <>
              <Alert variant="info" icon={<CircleAlert />} tinted>
                AskMico Admin reviews your report and contacts you within 24 hours.
              </Alert>
              {state.error && (
                <Alert variant="danger" title="We couldn’t send your report">
                  {state.error}
                </Alert>
              )}
              <Button fullWidth loading={state.sending} onClick={handleSend}>
                Send to AskMico
              </Button>
              <Button
                variant="secondary"
                fullWidth
                disabled={state.sending}
                onClick={() => setStep(1)}
              >
                Back
              </Button>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

/** Report a provider asking for money outside the approved quote (private). */
export default function ReportExtraMoneyPage() {
  return (
    <JobGate redirect={(job) => !REPORTABLE.includes(job.status) && jobUrl(job.id)}>
      {(job) => <ReportExtraMoney job={job} />}
    </JobGate>
  );
}
