import { cn } from '@/utils/cn';

const TONES = {
  primary: 'bg-primary-soft text-primary',
  success: 'bg-success-soft text-success',
  danger: 'bg-danger-soft text-danger',
  warning: 'bg-warning-soft text-warning',
};

export default function IconBadge({ icon, tone = 'primary', round = false, className }) {
  return (
    <div
      className={cn(
        'flex size-13 shrink-0 items-center justify-center *:size-6',
        round ? 'rounded-full' : 'rounded-lg',
        TONES[tone],
        className,
      )}
    >
      {icon}
    </div>
  );
}
