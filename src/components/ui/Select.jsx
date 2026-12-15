import { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils/cn';
import Field from './Field';
import { fieldBoxClasses } from './fieldStyles';

/**
 * Looks like <Input /> with a chevron on the right.
 * <Select label="State" placeholder="Choose a state" options={[{ value: 'la', label: 'Lagos' }]} />
 * You can pass <option> children instead of `options`.
 */
export default function Select({
  label,
  error,
  helperText,
  leftIcon,
  placeholder,
  options,
  id,
  className,
  children,
  ref,
  ...props
}) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const messageId = `${selectId}-message`;

  // Uncontrolled selects start on the placeholder.
  const defaultValue =
    props.value === undefined && props.defaultValue === undefined && placeholder ? '' : undefined;

  return (
    <Field
      label={label}
      htmlFor={selectId}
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

        <select
          ref={ref}
          id={selectId}
          defaultValue={defaultValue}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || helperText ? messageId : undefined}
          className={cn(
            'h-full min-w-0 flex-1 cursor-pointer appearance-none bg-transparent pr-7 text-ink outline-none',
            'disabled:cursor-not-allowed has-[option[value=""]:checked]:text-muted',
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
          {children}
        </select>

        <ChevronDown className="pointer-events-none absolute right-4 size-5 text-muted" />
      </div>
    </Field>
  );
}
