import { cn } from '@/utils/cn';

/**
 * Shared box look for Input, Select, MenuSelect and OtpInput.
 * - default: surface bg, border        - filled: white bg
 * - focus / active: primary border, white bg, soft primary ring
 * - error: danger border, white bg, soft danger ring
 * Text colour is set by each control.
 */
export function fieldBoxClasses({ error = false, filled = false, active = false } = {}) {
  let state;
  if (error) state = 'border-danger bg-white ring-4 ring-danger/10';
  else if (active) state = 'border-primary bg-white ring-4 ring-primary/10';
  else
    state = cn(
      'border-border focus-within:border-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/10',
      filled ? 'bg-white' : 'bg-surface',
    );

  return cn(
    'rounded-md border text-control transition-[background-color,border-color,box-shadow]',
    'disabled:cursor-not-allowed disabled:opacity-60 has-[:is(input,select):disabled]:cursor-not-allowed has-[:is(input,select):disabled]:opacity-60',
    state,
  );
}
