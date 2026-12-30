/** Live microphone bars: `levels` are 0–1 numbers from useVoiceRecorder. */
export default function Waveform({ levels }) {
  return (
    <div className="flex h-12 items-center gap-1.5" aria-hidden="true">
      {levels.map((level, index) => (
        <span
          // Bars are fixed positions, so the index is a stable key.
          key={index}
          className="w-1 rounded-full bg-primary transition-[height] duration-100"
          style={{ height: `${8 + Math.round(level * 40)}px` }}
        />
      ))}
    </div>
  );
}
