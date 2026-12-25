import { CircleAlert, CircleCheck, Clock, RotateCw, ShieldCheck } from 'lucide-react';
import { cn } from '@/utils/cn';

const VARIANTS = {
  success: { box: 'bg-success-soft', accent: 'text-success', Icon: CircleCheck },
  danger: { box: 'bg-danger-soft', accent: 'text-danger', Icon: CircleAlert },
  warning: { box: 'bg-warning-soft', accent: 'text-warning', Icon: Clock },
  info: { box: 'bg-primary-soft', accent: 'text-primary', Icon: ShieldCheck },
  violet: { box: 'bg-violet-soft', accent: 'text-violet', Icon: RotateCw },
};

/** `tinted` colours the text too (one-line notices); `action` sits at the top right. */
export default function Alert({
  variant = 'info',
  title,
  icon,
  action,
  tinted = false,
  className,
  children,
}) {
  const { box, accent, Icon } = VARIANTS[variant];

  return (
    <div
      role={variant === 'danger' ? 'alert' : 'status'}
      className={cn('flex gap-3 rounded-md p-4', box, className)}
    >
      <span className={cn('flex shrink-0 *:size-5', accent)}>{icon ?? <Icon />}</span>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {title && <p className={cn('text-control font-semibold', accent)}>{title}</p>}
        {children && <div className={cn('text-sm', tinted ? accent : 'text-body')}>{children}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
