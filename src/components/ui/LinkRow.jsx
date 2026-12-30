import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { cn } from '@/utils/cn';
import AppImage from './AppImage';

const TONES = {
  primary: 'bg-primary-soft text-primary',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  neutral: 'bg-surface text-muted',
};

const rowClass = (highlight) =>
  cn(
    'flex items-center gap-3 rounded-lg border px-4 py-3.5 sm:gap-4 sm:pr-6',
    highlight ? 'border-primary/15 bg-primary-soft' : 'border-border bg-white',
  );
const linkClass =
  'transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

/** `to` is a router link, `href` opens a new tab; with neither it is a plain row. */
export default function LinkRow({
  to,
  href,
  icon,
  avatar,
  tone = 'primary',
  title,
  description,
  aside,
  highlight = false,
  onClick,
  className,
}) {
  const content = (
    <>
      {avatar ? (
        <AppImage
          src={avatar}
          alt=""
          className="size-11 shrink-0 rounded-full"
          imgClassName="object-cover"
        />
      ) : (
        <span
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-sm *:size-5',
            TONES[tone],
          )}
        >
          {icon}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-semibold text-ink">{title}</span>
        {description && <span className="text-sm text-muted">{description}</span>}
      </span>
      {(aside || to || href) && (
        <span className="flex shrink-0 items-center gap-2 text-sm text-muted sm:gap-3">
          {aside}
          {(to || href) && <ChevronRight className="size-5" aria-hidden="true" />}
        </span>
      )}
    </>
  );

  if (to) {
    return (
      <Link to={to} onClick={onClick} className={cn(rowClass(highlight), linkClass, className)}>
        {content}
      </Link>
    );
  }
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        onClick={onClick}
        className={cn(rowClass(highlight), linkClass, className)}
      >
        {content}
      </a>
    );
  }
  return <div className={cn(rowClass(highlight), className)}>{content}</div>;
}
