import { Clock } from 'lucide-react';

export default function TimerNote({ children }) {
  return (
    <p className="flex items-center gap-2 text-sm text-muted">
      <Clock className="size-4 shrink-0" aria-hidden="true" />
      {children}
    </p>
  );
}
