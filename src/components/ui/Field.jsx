import { cn } from '@/utils/cn';

/**
 * Label + control + error/helper text. Used by Input, Select and OtpInput.
 * The error message replaces the helper text when both are set.
 * `error` can be `true` to show the error state without a message.
 */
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
