import { Link } from 'react-router';
import { cn } from '@/utils/cn';
import Spinner from './Spinner';

const VARIANTS = {
  primary: 'bg-primary text-white shadow-button hover:bg-primary/90',
  secondary: 'border border-border bg-white text-ink hover:bg-surface',
  outline: 'border border-muted bg-white text-ink hover:bg-surface', // stronger border (Save & exit)
  soft: 'bg-primary-soft text-primary hover:bg-primary/10',
  danger: 'bg-danger text-white hover:bg-danger/90',
  'danger-soft': 'bg-danger-soft text-danger hover:bg-danger/10',
  ghost: 'h-9 px-1 text-primary hover:underline',
  link: 'text-primary hover:underline', // inline text action inside a sentence
};

// Heights for the boxed variants (ghost and link have their own).
const SIZES = {
  md: 'h-13 px-5', // 52px, the default
  sm: 'h-10 px-4', // 40px, top bar and table rows
};

/**
 * <Button variant="primary|secondary|outline|soft|danger|danger-soft|ghost|link" size="md|sm"
 *         leftIcon={<Mail />} rightIcon={<ArrowRight />} loading disabled fullWidth>
 * `ghost` is the text-link style (no background, 36px tall); `link` is the same look inline in a sentence.
 * Pass `to` to render a router link that looks like a button (e.g. "All categories →"), or `href`
 * for a plain link (tel:, mailto:). A disabled `to` / `href` button can't be followed.
 */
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
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-md text-control font-semibold transition-colors',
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
