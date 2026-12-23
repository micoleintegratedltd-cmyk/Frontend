import { cn } from '@/utils/cn';

export default function StepProgress({ current, total = 3, label }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2" aria-hidden="true">
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            className={cn('h-1 flex-1 rounded-full', index < current ? 'bg-primary' : 'bg-border')}
          />
        ))}
      </div>
      <p className="text-overline text-primary uppercase">
        Step {current} of {total} · {label}
      </p>
    </div>
  );
}
