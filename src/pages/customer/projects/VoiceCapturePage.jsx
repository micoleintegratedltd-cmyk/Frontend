import { useState } from 'react';
import { CircleCheck, Mic, Pencil, RotateCw, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router';
import ProjectFlowStep from '@/components/projects/ProjectFlowStep';
import Waveform from '@/components/voice/Waveform';
import { Alert, Button, Card, Chip, Spinner } from '@/components/ui';
import { useProjectDraft } from '@/hooks/useProjectDraft';
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder';
import { ROUTES } from '@/routes/paths';
import { transcribeVoiceNote } from '@/services/projectService';
import { cn } from '@/utils/cn';
import { formatDuration } from '@/utils/format';
import { errorMessage } from '@/utils/errors';

const MAX_SECONDS = 120;

const MIC_ERRORS = {
  denied: {
    title: 'Microphone blocked',
    text: 'Allow microphone access in your browser’s site settings, or type your project instead.',
  },
  unsupported: {
    title: 'Voice isn’t available here',
    text: 'This browser can’t record audio. Type your project instead.',
  },
  error: {
    title: 'We couldn’t start your microphone',
    text: 'Check that a microphone is connected and try again, or type your project instead.',
  },
};

function statusText(status, seconds, transcribing) {
  if (transcribing) return 'Mico is writing up your project…';
  if (status === 'recording') return `Listening… ${formatDuration(seconds)}`;
  if (status === 'limit')
    return `That’s the ${MAX_SECONDS / 60}-minute limit. Tap Done to continue.`;
  if (status === 'requesting') return 'Waiting for your microphone…';
  return 'Tap the microphone and start speaking';
}

function Aside() {
  return (
    <>
      <Alert variant="info" title="Microphone access" icon={<ShieldCheck />}>
        Allow microphone access when your browser asks. If it’s blocked, you can still type your
        project.
      </Alert>
      <Button to={ROUTES.projectNew} variant="secondary" fullWidth leftIcon={<Pencil />}>
        Type instead
      </Button>
    </>
  );
}

/** Voice capture (alternate path): record, then Mico fills in the project. */
export default function VoiceCapturePage() {
  const { draft, options, update, voice, setVoice } = useProjectDraft();
  const navigate = useNavigate();
  const recorder = useVoiceRecorder({ maxSeconds: MAX_SECONDS });
  const [transcribing, setTranscribing] = useState(false);
  const [error, setError] = useState('');

  const active = recorder.status === 'recording' || recorder.status === 'limit';
  const micError = MIC_ERRORS[recorder.status];
  const language = draft.voiceLanguage;
  const languageLabel = options.voiceLanguages.find((item) => item.value === language)?.label;

  const handleDone = async () => {
    const recording = await recorder.stop();
    if (!recording) return;
    setTranscribing(true);
    setError('');
    try {
      const result = await transcribeVoiceNote({ audio: recording.blob, language });
      if (voice?.url) URL.revokeObjectURL(voice.url);
      setVoice({ ...recording, ...result, language: languageLabel });
      navigate(ROUTES.projectNewVoiceConfirm);
    } catch (transcribeError) {
      URL.revokeObjectURL(recording.url);
      setTranscribing(false);
      setError(errorMessage(transcribeError));
    }
  };

  const handleStartOver = () => {
    recorder.discard();
    recorder.start();
  };

  return (
    <ProjectFlowStep
      step={1}
      title="Tell us about your project"
      intro="Speak naturally. We’ll turn it into a project for you."
      aside={<Aside />}
    >
      <Card rounded="xl" className="flex flex-col items-center gap-5 p-6">
        <div className="flex w-full flex-wrap items-center gap-2.5">
          <span id="voice-language" className="mr-2 text-label text-ink">
            Language
          </span>
          <div role="group" aria-labelledby="voice-language" className="flex flex-wrap gap-2.5">
            {options.voiceLanguages.map((item) => (
              <Chip
                key={item.value}
                selected={language === item.value}
                disabled={active || transcribing}
                onClick={() => update({ voiceLanguage: item.value })}
              >
                {item.label}
              </Chip>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={recorder.start}
          disabled={active || transcribing || recorder.status === 'requesting'}
          aria-label={active ? 'Recording' : 'Start recording'}
          className={cn(
            'flex size-35 items-center justify-center rounded-full bg-primary/30 transition-transform enabled:cursor-pointer enabled:hover:scale-105',
            'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary',
          )}
        >
          <span className="flex size-27 items-center justify-center rounded-full bg-primary text-white">
            <Mic className="size-9" aria-hidden="true" />
          </span>
        </button>

        <p role="status" className="text-lead font-bold text-primary">
          {statusText(recorder.status, recorder.seconds, transcribing)}
        </p>

        {transcribing ? (
          <Spinner size="lg" className="text-primary" label="Writing up your project" />
        ) : (
          active && <Waveform levels={recorder.levels} />
        )}

        {micError && (
          <Alert variant="danger" title={micError.title} className="w-full">
            {micError.text}
          </Alert>
        )}
        {error && (
          <Alert variant="danger" title="We couldn’t understand that recording" className="w-full">
            {error}
          </Alert>
        )}

        {active && (
          <div className="flex w-full flex-col gap-2 rounded-lg bg-surface p-4.5">
            <span className="text-overline text-muted uppercase">Live transcript</span>
            <p className="text-ink">
              Keep talking in {languageLabel}. Mico writes up what you said when you tap Done.
            </p>
          </div>
        )}

        {active && (
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <Button variant="secondary" leftIcon={<RotateCw />} onClick={handleStartOver}>
              Start over
            </Button>
            <Button leftIcon={<CircleCheck />} onClick={handleDone} disabled={recorder.seconds < 1}>
              Done, review details
            </Button>
          </div>
        )}
      </Card>
    </ProjectFlowStep>
  );
}
