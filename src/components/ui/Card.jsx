import { cn } from '@/utils/cn';

const TONES = {
  white: 'bg-white',
  surface: 'bg-surface', // light grey info boxes (checklists, summaries)
};

const RADII = { lg: 'rounded-lg', xl: 'rounded-xl' };

/**
 * Content container with a border. `tone="white|surface"`, `as` changes the element.
 * `rounded="lg|xl"`: 16px (default) or 20px (customer app panels).
 * No built-in padding: add it with className (e.g. "p-5").
 */
export default function Card({
  as: Component = 'div',
  tone = 'white',
  rounded = 'lg',
  className,
  children,
  ...props
}) {
  return (
    <Component
      className={cn('border border-border', RADII[rounded], TONES[tone], className)}
      {...props}
    >
      {children}
    </Component>
  );
}
