import { useState } from 'react';
import { CircleCheck, Mic } from 'lucide-react';
import { useNavigate } from 'react-router';
import Waveform from '@/components/voice/Waveform';
import { Alert, Button, IconBadge, Modal, Spinner } from '@/components/ui';
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder';
import { transcribeVoiceSearch } from '@/services/searchService';
import { cn } from '@/utils/cn';
import { formatDuration } from '@/utils/format';
import { searchUrl } from '@/utils/searchParams';
import { errorMessage } from '@/utils/errors';

const MAX_SECONDS = 30;

const MIC_ERRORS = {
  denied: 'Allow microphone access in your browser’s site settings, or type your search instead.',
  unsupported: 'This browser can’t record audio. Type your search instead.',
  error: 'We couldn’t start your microphone. Check it’s connected, or type your search instead.',
};

function statusText(status, seconds, working) {
  if (working) return 'Finding the right providers…';
  if (status === 'recording') return `Listening… ${formatDuration(seconds)}`;
  if (status === 'limit') return 'Got it. Tap Search to see providers.';
  if (status === 'requesting') return 'Waiting for your microphone…';
  return 'Tap the microphone and say what you need';
}

function VoiceSearch({ onDone }) {
  const navigate = useNavigate();
  const recorder = useVoiceRecorder({ maxSeconds: MAX_SECONDS });
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');
  const active = recorder.status === 'recording' || recorder.status === 'limit';

  const handleSearch = async () => {
    const recording = await recorder.stop();
    if (!recording) return;
    URL.revokeObjectURL(recording.url);
    setWorking(true);
    setError('');
    try {
      const { query, when } = await transcribeVoiceSearch({ audio: recording.blob });
      onDone();
      navigate(searchUrl({ q: query, when }));
    } catch (searchError) {
      setWorking(false);
      setError(errorMessage(searchError));
    }
  };

  return (
    <div className="flex flex-col items-center gap-5">
      <p className="self-start">Try “I need an electrician to fix my inverter today”.</p>
      <button
        type="button"
        onClick={recorder.start}
        disabled={active || working || recorder.status === 'requesting'}
        aria-label={active ? 'Recording' : 'Start recording'}
        className={cn(
          'flex size-28 items-center justify-center rounded-full bg-primary/30 transition-transform enabled:cursor-pointer enabled:hover:scale-105',
          'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary',
          recorder.status === 'recording' && 'animate-pulse',
        )}
      >
        <span className="flex size-21 items-center justify-center rounded-full bg-primary text-white">
          <Mic className="size-8" aria-hidden="true" />
        </span>
      </button>
      <p role="status" className="font-bold text-primary">
        {statusText(recorder.status, recorder.seconds, working)}
      </p>
      {working ? (
        <Spinner size="lg" className="text-primary" label="Searching" />
      ) : (
        active && <Waveform levels={recorder.levels} />
      )}
      {MIC_ERRORS[recorder.status] && (
        <Alert variant="danger" title="Voice search isn’t available" className="w-full">
          {MIC_ERRORS[recorder.status]}
        </Alert>
      )}
      {error && (
        <Alert variant="danger" title="We couldn’t understand that" className="w-full">
          {error}
        </Alert>
      )}
      {active && (
        <Button
          fullWidth
          leftIcon={<CircleCheck />}
          onClick={handleSearch}
          disabled={recorder.seconds < 1}
        >
          Search
        </Button>
      )}
    </div>
  );
}

/** Voice search (mic and "Search with your voice"): record, then open the results. */
export default function VoiceSearchModal({ open, onClose }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      icon={<IconBadge icon={<Mic />} />}
      title="Search with your voice"
    >
      {/* Mounted only while open, so closing releases the microphone. */}
      {open && <VoiceSearch onDone={onClose} />}
    </Modal>
  );
}
