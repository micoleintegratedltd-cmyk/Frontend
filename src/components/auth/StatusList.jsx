import { CircleCheck, Clock } from 'lucide-react';
import { cn } from '@/utils/cn';

const TEXT = { done: 'text-ink', active: 'text-muted', todo: 'text-body' };

export default function StatusList({ items }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map(({ label, status }) => (
        <li key={label} className="flex items-center gap-3">
          {status === 'done' ? (
            <CircleCheck className="size-5 shrink-0 text-success" aria-label="Done" />
          ) : (
            <Clock className="size-5 shrink-0 text-muted" aria-label="Pending" />
          )}
          <span className={cn(status === 'done' && 'font-medium', TEXT[status])}>{label}</span>
        </li>
      ))}
    </ul>
  );
}
