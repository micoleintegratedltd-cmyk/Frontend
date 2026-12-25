import { useEffect } from 'react';
import { Bell } from 'lucide-react';
import TextLink from './TextLink';

/** `onClose` runs after `duration` ms (null keeps it up). */
export default function Toast({
  open,
  icon = <Bell />,
  title,
  time,
  action,
  duration = 10000,
  onClose,
  children,
}) {
  useEffect(() => {
    if (!open || !duration || !onClose) return undefined;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [open, duration, onClose]);

  if (!open) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-4 top-18 z-40 flex gap-3 rounded-lg border border-border bg-white p-4 shadow-xl sm:left-auto sm:w-88"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-success-soft text-success *:size-5">
        {icon}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-baseline justify-between gap-3">
          <span className="font-semibold text-ink">{title}</span>
          {time && <span className="shrink-0 text-footer text-muted">{time}</span>}
        </div>
        <p className="text-sm">{children}</p>
        {action && (
          <TextLink to={action.to} className="text-sm">
            {action.label}
          </TextLink>
        )}
      </div>
    </div>
  );
}
