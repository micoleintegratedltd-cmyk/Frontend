import { useId } from 'react';
import { cn } from '@/utils/cn';
import Field from './Field';
import { fieldBoxClasses } from './fieldStyles';

/**
 * <Input label="Email" leftIcon={<Mail />} placeholder="you@example.com" error={errors.email} />
 * Icons are sized 20px and coloured muted automatically.
 * `className` styles the wrapper; all other props go to the <input>.
 */
export default function Input({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  id,
  className,
  ref,
  ...props
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;

  return (
    <Field
      label={label}
      htmlFor={inputId}
      error={error}
      helperText={helperText}
      messageId={messageId}
      className={className}
    >
      <div
        className={cn(
          'flex h-13 items-center gap-2.5 px-4',
          fieldBoxClasses({ error, filled: Boolean(props.value ?? props.defaultValue) }),
        )}
      >
        {leftIcon && <span className="flex shrink-0 text-muted *:size-5">{leftIcon}</span>}

        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || helperText ? messageId : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-muted disabled:cursor-not-allowed"
          {...props}
        />

        {rightIcon && <span className="flex shrink-0 text-muted *:size-5">{rightIcon}</span>}
      </div>
    </Field>
  );
}
