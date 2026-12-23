import { cn } from '@/utils/cn';

const TONES = {
  white: 'bg-white',
  surface: 'bg-surface',
};

const RADII = { lg: 'rounded-lg', xl: 'rounded-xl' };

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
