import { CircleCheck } from 'lucide-react';
import { cn } from '@/utils/cn';

export default function Chip({ selected = false, className, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        'inline-flex h-9.5 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-control whitespace-nowrap transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        selected
          ? 'border-primary bg-primary-soft text-primary'
          : 'border-border bg-white text-body hover:border-primary/40',
        className,
      )}
      {...props}
    >
      {selected && <CircleCheck className="size-4" aria-hidden="true" />}
      {children}
    </button>
  );
}
