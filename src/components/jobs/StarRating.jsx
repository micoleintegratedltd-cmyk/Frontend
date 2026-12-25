import { Star } from 'lucide-react';
import { cn } from '@/utils/cn';

const SIZES = { lg: 'size-8', sm: 'size-5' };

/** With `onChange` it’s a radio group; without, it only shows `value`. */
export default function StarRating({ label, value, onChange, size = 'lg', boxed, className }) {
  const star = (number) => (
    <Star
      aria-hidden="true"
      className={cn(
        boxed ? 'size-6' : SIZES[size],
        number <= value
          ? cn('text-warning', boxed ? 'fill-warning' : 'fill-warning-soft')
          : boxed
            ? 'text-muted'
            : 'text-border',
      )}
    />
  );

  if (!onChange) {
    return (
      <span
        role="img"
        aria-label={`${value} out of 5 stars`}
        className={cn('flex gap-1.5', className)}
      >
        {[1, 2, 3, 4, 5].map((number) => (
          <span key={number}>{star(number)}</span>
        ))}
      </span>
    );
  }

  return (
    <span
      role="radiogroup"
      aria-label={label}
      className={cn('flex', boxed ? 'gap-2.5' : 'gap-1', className)}
    >
      {[1, 2, 3, 4, 5].map((number) => (
        <button
          key={number}
          type="button"
          role="radio"
          aria-checked={value === number}
          aria-label={`${number} star${number === 1 ? '' : 's'}`}
          onClick={() => onChange(number)}
          className={cn(
            'cursor-pointer focus-visible:outline-2 focus-visible:outline-primary',
            boxed
              ? cn(
                  'flex size-13 items-center justify-center rounded-md border transition-colors',
                  number <= value
                    ? 'border-warning bg-warning-soft'
                    : 'border-border bg-surface hover:bg-white',
                )
              : 'rounded-xs p-0.5 transition-transform hover:scale-110',
          )}
        >
          {star(number)}
        </button>
      ))}
    </span>
  );
}
