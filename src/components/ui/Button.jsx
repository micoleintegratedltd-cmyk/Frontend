import { Link } from 'react-router';
import { cn } from '@/utils/cn';
import Spinner from './Spinner';

const VARIANTS = {
  primary: 'bg-primary text-white shadow-button hover:bg-primary/90',
  secondary: 'border border-border bg-white text-ink hover:bg-surface',
  outline: 'border border-muted bg-white text-ink hover:bg-surface',
  soft: 'bg-primary-soft text-primary hover:bg-primary/10',
  danger: 'bg-danger text-white hover:bg-danger/90',
  'danger-soft': 'bg-danger-soft text-danger hover:bg-danger/10',
  ghost: 'min-h-9 px-1 text-primary hover:underline',
  link: 'text-primary hover:underline',
};

// Minimum heights for the boxed variants, so a label that wraps on a phone grows the button.
const SIZES = {
  md: 'min-h-13 px-5 py-3',
  sm: 'min-h-10 px-4 py-2',
};

/** `to` renders a router link, `href` a plain link (tel:, mailto:). */
export default function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  to,
  href,
  leftIcon,
  rightIcon,
  loading = false,
  disabled = false,
  fullWidth = false,
  className,
  children,
  ...props
}) {
  // A disabled link renders as a disabled button, so it can't be followed.
  const asLink = (to || href) && !disabled;
  const Component = asLink ? (to ? Link : 'a') : 'button';
  let elementProps = { type, disabled: disabled || loading, 'aria-busy': loading || undefined };
  if (asLink) elementProps = to ? { to } : { href };

  return (
    <Component
      {...elementProps}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-md text-center text-control font-semibold transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        'disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTS[variant],
        variant !== 'ghost' && variant !== 'link' && SIZES[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {loading ? (
        <Spinner size="sm" className="size-5" />
      ) : (
        leftIcon && <span className="flex shrink-0 *:size-5">{leftIcon}</span>
      )}
      {children}
      {rightIcon && <span className="flex shrink-0 *:size-5">{rightIcon}</span>}
    </Component>
  );
}
