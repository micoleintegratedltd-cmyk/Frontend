import { CircleCheck } from 'lucide-react';
import { cn } from '@/utils/cn';

function Marker({ number, status }) {
  if (status === 'done') {
    return (
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-success text-white">
        <CircleCheck className="size-4" aria-hidden="true" />
      </span>
    );
  }
  return (
    <span
      className={cn(
        'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
        status === 'current' ? 'bg-primary text-white' : 'border border-border bg-white text-muted',
      )}
    >
      {number}
    </span>
  );
}

export default function Timeline({ steps, divided = false, className }) {
  return (
    <ol className={cn('flex flex-col', className)}>
      {steps.map((step, index) => {
        const last = index === steps.length - 1;
        return (
          <li
            key={step.title}
            aria-current={step.status === 'current' ? 'step' : undefined}
            className={cn('flex gap-3.5', divided && 'items-center')}
          >
            <span className="flex flex-col items-center">
              <Marker number={index + 1} status={step.status} />
              {!last && !divided && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'my-1 w-0.5 flex-1 rounded-full',
                    step.status === 'done' ? 'bg-success' : 'bg-border',
                  )}
                />
              )}
            </span>
            <div
              className={cn(
                'flex min-w-0 flex-col gap-0.5',
                divided ? 'flex-1 py-3' : !last && 'pb-5',
                divided && !last && 'border-b border-border',
              )}
            >
              <span className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    'font-semibold',
                    step.status === 'todo' ? 'text-muted' : 'text-ink',
                  )}
                >
                  {step.title}
                </span>
                {step.badge && (
                  <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-footer font-medium text-primary">
                    {step.badge}
                  </span>
                )}
              </span>
              {step.text && <span className="text-sm text-muted">{step.text}</span>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
