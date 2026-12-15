import { useId } from 'react';
import { CircleCheck } from 'lucide-react';
import { cn } from '@/utils/cn';

const TONES = {
  primary: 'checked:border-primary checked:bg-primary',
  success: 'checked:border-success checked:bg-success',
};

/**
 * <Checkbox checked={agreed} onChange={(e) => setAgreed(e.target.checked)}>I agree…</Checkbox>
 * `tone="success"` ticks in green. Without children, pass an aria-label. Label text inherits the surrounding colour; pass className (e.g. "text-ink") to change it.
 */
export default function Checkbox({ id, error, tone = 'primary', className, children, ...props }) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <span className="relative flex size-5 shrink-0">
        <input
          id={inputId}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          className={cn(
            'peer size-5 cursor-pointer appearance-none rounded-xs border bg-white transition-colors',
            TONES[tone],
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
            error ? 'border-danger' : 'border-border',
          )}
          {...props}
        />
        <CircleCheck
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 m-auto size-3.5 text-white opacity-0 peer-checked:opacity-100"
        />
      </span>
      {children && (
        <label htmlFor={inputId} className="cursor-pointer text-control">
          {children}
        </label>
      )}
    </div>
  );
}
