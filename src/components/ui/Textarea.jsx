import { useId } from 'react';
import { cn } from '@/utils/cn';
import Field from './Field';
import { fieldBoxClasses } from './fieldStyles';

/** `className` styles the wrapper; other props go to the <textarea>. */
export default function Textarea({
  label,
  error,
  helperText,
  id,
  rows = 4,
  action,
  className,
  ref,
  ...props
}) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const messageId = `${textareaId}-message`;

  return (
    <Field
      label={label}
      htmlFor={textareaId}
      error={error}
      helperText={helperText}
      messageId={messageId}
      className={className}
    >
      <div className="relative">
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || helperText ? messageId : undefined}
          className={cn(
            'block w-full resize-y py-3.5 pl-4 text-ink outline-none placeholder:text-muted',
            action ? 'pr-12' : 'pr-4',
            fieldBoxClasses({ error, filled: Boolean(props.value ?? props.defaultValue) }),
          )}
          {...props}
        />
        {action && (
          <span className="absolute top-3.5 right-4 flex text-muted *:size-5">{action}</span>
        )}
      </div>
    </Field>
  );
}
