import { cn } from '@/utils/cn';

/** `error` replaces the helper text; `error={true}` shows the error state with no message. */
export default function Field({
  label,
  htmlFor,
  error,
  helperText,
  messageId,
  className,
  children,
}) {
  const message = (typeof error === 'string' && error) || helperText;

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {label && (
        <label htmlFor={htmlFor} className="text-label text-ink">
          {label}
        </label>
      )}

      {children}

      {message && (
        <p
          id={messageId}
          className={cn('text-sm', message === error ? 'text-danger' : 'text-muted')}
        >
          {message}
        </p>
      )}
    </div>
  );
}
