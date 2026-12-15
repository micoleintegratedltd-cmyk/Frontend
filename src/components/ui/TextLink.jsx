import { Link } from 'react-router';
import { cn } from '@/utils/cn';

/**
 * Primary-coloured text link for in-app navigation: <TextLink to={ROUTES.login}>Log in</TextLink>
 * Optional leftIcon / rightIcon (sized 20px).
 */
export default function TextLink({ to, leftIcon, rightIcon, className, children, ...props }) {
  return (
    <Link
      to={to}
      className={cn(
        'inline-flex items-center gap-2 rounded-xs font-semibold text-primary hover:underline',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        className,
      )}
      {...props}
    >
      {leftIcon && <span className="flex shrink-0 *:size-5">{leftIcon}</span>}
      {children}
      {rightIcon && <span className="flex shrink-0 *:size-5">{rightIcon}</span>}
    </Link>
  );
}
