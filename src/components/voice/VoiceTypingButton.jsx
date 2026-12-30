import { useRef, useState } from 'react';
import { Mic } from 'lucide-react';
import { cn } from '@/utils/cn';

const Recognition =
  typeof window === 'undefined'
    ? null
    : (window.SpeechRecognition ?? window.webkitSpeechRecognition);

/** Hidden in browsers without speech recognition; dictation is added after `value`. */
export default function VoiceTypingButton({ label, value, onText }) {
  const [listening, setListening] = useState(false);
  const recognition = useRef(null);

  if (!Recognition) return null;

  const toggle = () => {
    if (listening) {
      recognition.current?.stop();
      return;
    }
    const next = new Recognition();
    next.lang = 'en-NG';
    next.onresult = (event) => {
      const spoken = event.results[0][0].transcript;
      onText(value === undefined ? spoken : [value.trim(), spoken].filter(Boolean).join(' '));
    };
    next.onend = () => setListening(false);
    next.onerror = () => setListening(false);
    recognition.current = next;
    next.start();
    setListening(true);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={listening}
      aria-label={listening ? 'Stop voice typing' : `Voice typing: ${label}`}
      className={cn(
        'flex cursor-pointer rounded-xs transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary',
        listening ? 'text-primary' : 'text-muted',
      )}
    >
      <Mic className="size-5" />
    </button>
  );
}
