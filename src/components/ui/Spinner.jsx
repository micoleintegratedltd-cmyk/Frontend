import { LoaderCircle } from 'lucide-react';
import { cn } from '@/utils/cn';

const SIZES = { sm: 'size-4', md: 'size-6', lg: 'size-10' };

/** Spinning loader. Takes the current text colour, so set colour with a text-* class. */
export default function Spinner({ size = 'md', label = 'Loading', className }) {
  return (
    <LoaderCircle
      role="status"
      aria-label={label}
      className={cn('shrink-0 animate-spin', SIZES[size], className)}
    />
  );
}
