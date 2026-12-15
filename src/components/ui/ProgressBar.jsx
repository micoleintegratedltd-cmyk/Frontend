import { cn } from '@/utils/cn';

const TONES = { primary: 'bg-primary', warning: 'bg-warning' };

/** Thin progress track. `value` is 0–100. `tone="warning"` is for rating bars. */
export default function ProgressBar({ value, label = 'Progress', tone = 'primary', className }) {
  const percent = Math.min(100, Math.max(0, value));

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-border', className)}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-500', TONES[tone])}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
