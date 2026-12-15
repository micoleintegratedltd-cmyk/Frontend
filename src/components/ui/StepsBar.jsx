import { CircleCheck } from 'lucide-react';
import { cn } from '@/utils/cn';

function StepMarker({ number, status }) {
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
        status === 'active' ? 'bg-primary text-white' : 'bg-surface text-muted',
      )}
    >
      {number}
    </span>
  );
}

/**
 * "STEP 1 Location … STEP 5 Security" bar: <StepsBar steps={['Location', 'Profile']} current={1} />
 * `current` is 1-based; earlier steps show a green tick. Labels are hidden below md.
 * Used by onboarding (O3–O7) and Post a project (PJ1–PJ5).
 */
export default function StepsBar({ steps, current }) {
  return (
    <ol className="flex gap-1 rounded-lg border border-border bg-white p-2">
      {steps.map((label, index) => {
        const number = index + 1;
        const status = number < current ? 'done' : number === current ? 'active' : 'todo';
        return (
          <li
            key={label}
            aria-current={status === 'active' ? 'step' : undefined}
            className={cn(
              'flex min-w-0 flex-1 items-center justify-center gap-2.5 rounded-md px-1 py-2.5 sm:justify-start sm:px-3',
              status === 'active' && 'bg-primary-soft',
            )}
          >
            <StepMarker number={number} status={status} />
            <span className="hidden min-w-0 flex-col md:flex">
              <span className="text-eyebrow text-muted uppercase">Step {number}</span>
              <span
                className={cn(
                  'truncate text-control font-medium',
                  status === 'todo' ? 'text-muted' : 'text-ink',
                )}
              >
                {label}
              </span>
            </span>
            <span className="sr-only md:hidden">
              Step {number}: {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
