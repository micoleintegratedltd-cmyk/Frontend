import { useId } from 'react';
import { cn } from '@/utils/cn';
import { formatDay, formatTime } from '@/utils/format';
import Field from './Field';
import { fieldBoxClasses } from './fieldStyles';

// Date and time fields show our format; the native picker sits invisibly on top of the box.
const PICKERS = {
  date: {
    format: (value) => formatDay(`${value}T00:00`, { year: true }).replace(' ', ', '),
    placeholder: 'Choose a date',
  },
  time: { format: (value) => formatTime(`2000-01-01T${value}`), placeholder: 'Choose a time' },
};

function openPicker(event) {
  try {
    event.currentTarget.showPicker?.();
  } catch {
    // Some browsers only open it from their own controls.
  }
}

/** `className` styles the wrapper; other props go to the <input>. */
export default function Input({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  formatValue,
  id,
  className,
  ref,
  ...props
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  const picker = props.value === undefined ? null : PICKERS[props.type];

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
          'relative flex h-13 items-center gap-2.5 px-4',
          fieldBoxClasses({ error, filled: Boolean(props.value ?? props.defaultValue) }),
        )}
      >
        {leftIcon && <span className="flex shrink-0 text-muted *:size-5">{leftIcon}</span>}

        {picker && (
          <span
            aria-hidden="true"
            className={cn('min-w-0 flex-1 truncate', props.value ? 'text-ink' : 'text-muted')}
          >
            {props.value
              ? (formatValue ?? picker.format)(props.value)
              : (props.placeholder ?? picker.placeholder)}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || helperText ? messageId : undefined}
          className={cn(
            'h-full min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-muted disabled:cursor-not-allowed',
            picker && 'absolute inset-0 cursor-pointer opacity-0',
          )}
          onClick={picker ? openPicker : undefined}
          {...props}
        />

        {rightIcon && <span className="flex shrink-0 text-muted *:size-5">{rightIcon}</span>}
      </div>
    </Field>
  );
}
