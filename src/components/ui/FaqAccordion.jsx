import { ChevronDown, CircleHelp } from 'lucide-react';
import { cn } from '@/utils/cn';

/** Native <details>, so it needs no state. */
export default function FaqAccordion({ items, icons = false, empty = 'No questions match.' }) {
  if (items.length === 0) return <p className="text-muted">{empty}</p>;

  return (
    <ul className="flex flex-col divide-y divide-border border-t border-border">
      {items.map((item) => (
        <li key={item.question}>
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center gap-3 py-4 text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
              {icons && (
                <span className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-primary-soft text-primary">
                  <CircleHelp className="size-4.5" aria-hidden="true" />
                </span>
              )}
              <span className="flex-1 font-medium">{item.question}</span>
              <ChevronDown
                className={cn(
                  'size-5 shrink-0 text-muted transition-transform group-open:rotate-180',
                )}
                aria-hidden="true"
              />
            </summary>
            <p className={cn('pb-4 text-sm', icons && 'pl-12')}>{item.answer}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}
