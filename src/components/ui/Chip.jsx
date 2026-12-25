import { CircleCheck } from 'lucide-react';
import { cn } from '@/utils/cn';

export default function Chip({ selected = false, className, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        'inline-flex min-h-9.5 max-w-full shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        selected
          ? 'border-primary bg-primary-soft text-primary'
          : 'border-border bg-white text-body hover:border-primary/40',
        className,
      )}
      {...props}
    >
      {selected && <CircleCheck className="size-4 shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}
