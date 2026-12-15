import { useId, useRef } from 'react';
import { cn } from '@/utils/cn';
import Field from './Field';
import { fieldBoxClasses } from './fieldStyles';

/**
 * Row of one-digit boxes for verification codes.
 * <OtpInput value={code} onChange={setCode} length={6} error={error} />
 * `value` is a string of digits; boxes fill left to right.
 */
export default function OtpInput({
  length = 6,
  value = '',
  onChange,
  label,
  error,
  helperText,
  disabled = false,
  autoFocus = false,
  className,
}) {
  const id = useId();
  const messageId = `${id}-message`;
  const inputs = useRef([]);

  const focusBox = (index) => inputs.current[Math.min(Math.max(index, 0), length - 1)]?.focus();

  const commit = (next) => {
    onChange?.(next.slice(0, length));
    focusBox(next.length);
  };

  const handleChange = (index, event) => {
    const digit = event.target.value.replace(/\D/g, '').slice(-1);
    if (digit) commit(value.slice(0, index) + digit + value.slice(index + 1));
  };

  const handleKeyDown = (index, event) => {
    if (event.key === 'Backspace') {
      event.preventDefault();
      // Delete this box's digit, or the previous one if this box is empty.
      const target = value[index] ? index : index - 1;
      if (target >= 0) {
        onChange?.(value.slice(0, target) + value.slice(target + 1));
        focusBox(target);
      }
    } else if (event.key === 'ArrowLeft') {
      focusBox(index - 1);
    } else if (event.key === 'ArrowRight') {
      focusBox(index + 1);
    }
  };

  const handlePaste = (index, event) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '');
    if (pasted) commit(value.slice(0, index) + pasted);
  };

  // Clicking a box past the first empty one moves to the first empty box instead.
  // (Typed digits always land contiguously because they are spliced into `value`.)
  const handleMouseDown = (index, event) => {
    if (index > value.length) {
      event.preventDefault();
      focusBox(value.length);
    }
  };

  return (
    <Field
      label={label}
      htmlFor={`${id}-0`}
      error={error}
      helperText={helperText}
      messageId={messageId}
      className={className}
    >
      <div className="flex gap-2 sm:gap-3">
        {Array.from({ length }, (_, index) => (
          <input
            key={index}
            ref={(el) => {
              inputs.current[index] = el;
            }}
            id={`${id}-${index}`}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={2}
            value={value[index] ?? ''}
            disabled={disabled}
            autoFocus={autoFocus && index === 0}
            aria-label={`Digit ${index + 1} of ${length}`}
            aria-invalid={error ? true : undefined}
            aria-describedby={error || helperText ? messageId : undefined}
            onChange={(event) => handleChange(index, event)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={(event) => handlePaste(index, event)}
            onMouseDown={(event) => handleMouseDown(index, event)}
            onFocus={(event) => event.target.select()}
            className={cn(
              'h-16 w-full min-w-0 text-center text-2xl font-semibold outline-none',
              error ? 'text-danger' : 'text-ink',
              fieldBoxClasses({ error, filled: Boolean(value[index]) }),
            )}
          />
        ))}
      </div>
    </Field>
  );
}
