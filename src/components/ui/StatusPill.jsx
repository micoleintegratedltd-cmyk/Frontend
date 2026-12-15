import { cn } from '@/utils/cn';

const TONES = {
  primary: 'bg-primary-soft text-primary',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  neutral: 'bg-surface text-muted',
};

// `sm` is for compact cards.
const SIZES = { md: 'text-sm', sm: 'text-footer' };

/** Small status label with a dot: <StatusPill tone="primary|success|warning|danger|neutral">Booked</StatusPill> */
export default function StatusPill({
  tone = 'primary',
  size = 'md',
  dot = true,
  className,
  children,
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium whitespace-nowrap',
        SIZES[size],
        TONES[tone],
        className,
      )}
    >
      {dot && <span className="size-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
}
