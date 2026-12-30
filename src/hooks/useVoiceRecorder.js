import { useCallback, useEffect, useRef, useState } from 'react';

const silence = (bars) => Array.from({ length: bars }, () => 0);

/** `levels` are 0–1 per bar; `stop()` resolves to { blob, url, seconds } or null. */
export function useVoiceRecorder({ maxSeconds = 120, bars = 15 } = {}) {
  const [status, setStatus] = useState('idle');
  const [seconds, setSeconds] = useState(0);
  const [levels, setLevels] = useState(() => silence(bars));
  const session = useRef(null);

  // Stop the microphone, the level meter and the timer.
  const release = useCallback(() => {
    const current = session.current;
    if (!current) return;
    cancelAnimationFrame(current.frame);
    clearInterval(current.timer);
    current.stream.getTracks().forEach((track) => track.stop());
    current.audioContext.close();
  }, []);

  useEffect(
    () => () => {
      if (session.current?.recorder.state !== 'inactive') session.current?.recorder.stop();
      release();
      session.current = null;
    },
    [release],
  );

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setStatus('unsupported');
      return;
    }
    setStatus('requesting');

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      setStatus(error.name === 'NotAllowedError' ? 'denied' : 'error');
      return;
    }

    const recorder = new MediaRecorder(stream);
    const chunks = [];
    recorder.ondataavailable = (event) => event.data.size && chunks.push(event.data);

    const audioContext = new AudioContext();
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 64;
    audioContext.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);

    const current = { stream, recorder, chunks, audioContext, startedAt: Date.now() };
    session.current = current;

    const measure = () => {
      analyser.getByteFrequencyData(data);
      setLevels(Array.from({ length: bars }, (_, index) => data[index + 1] / 255));
      current.frame = requestAnimationFrame(measure);
    };
    current.frame = requestAnimationFrame(measure);

    current.timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - current.startedAt) / 1000);
      setSeconds(elapsed);
      if (elapsed >= maxSeconds) {
        recorder.pause();
        clearInterval(current.timer);
        cancelAnimationFrame(current.frame);
        setLevels(silence(bars));
        setStatus('limit');
      }
    }, 250);

    recorder.start();
    setSeconds(0);
    setStatus('recording');
  }, [bars, maxSeconds]);

  const stop = useCallback(
    () =>
      new Promise((resolve) => {
        const current = session.current;
        if (!current || current.recorder.state === 'inactive') {
          resolve(null);
          return;
        }
        const length = Math.min((Date.now() - current.startedAt) / 1000, maxSeconds);
        current.recorder.onstop = () => {
          const blob = new Blob(current.chunks, {
            type: current.recorder.mimeType || 'audio/webm',
          });
          resolve({ blob, url: URL.createObjectURL(blob), seconds: length });
        };
        current.recorder.stop();
        release();
        session.current = null;
        setLevels(silence(bars));
        setStatus('idle');
      }),
    [bars, maxSeconds, release],
  );

  /** Throw the current recording away (Start over). */
  const discard = useCallback(() => {
    const current = session.current;
    if (current && current.recorder.state !== 'inactive') current.recorder.stop();
    release();
    session.current = null;
    setLevels(silence(bars));
    setSeconds(0);
    setStatus('idle');
  }, [bars, release]);

  return { status, seconds, levels, start, stop, discard };
}
