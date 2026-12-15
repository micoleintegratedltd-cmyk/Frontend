import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, CircleCheck } from 'lucide-react';
import { cn } from '@/utils/cn';
import Field from './Field';
import { fieldBoxClasses } from './fieldStyles';

/**
 * Select with rich options (icon + title + description). The open list pushes content down.
 * <MenuSelect label="Account type" placeholder="Select account type" leftIcon={<User />}
 *   options={[{ value, label, description, icon: <Briefcase /> }]} value={v} onChange={setV} />
 */
export default function MenuSelect({
  label,
  placeholder,
  leftIcon,
  options,
  value,
  onChange,
  error,
  helperText,
  id,
  className,
}) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listId = `${triggerId}-list`;
  const messageId = `${triggerId}-message`;
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const selected = options.find((option) => option.value === value);

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const choose = (optionValue) => {
    onChange?.(optionValue);
    setOpen(false);
    triggerRef.current?.focus();
  };

  // Arrow keys move between options.
  const handleListKeyDown = (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const buttons = [...event.currentTarget.querySelectorAll('button')];
    const index = buttons.indexOf(document.activeElement);
    const next = event.key === 'ArrowDown' ? index + 1 : index - 1;
    buttons[(next + buttons.length) % buttons.length]?.focus();
  };

  return (
    <Field
      label={label}
      htmlFor={triggerId}
      error={error}
      helperText={helperText}
      messageId={messageId}
      className={className}
    >
      <div ref={rootRef} className="flex flex-col gap-2">
        <button
          ref={triggerRef}
          id={triggerId}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || helperText ? messageId : undefined}
          onClick={() => setOpen((isOpen) => !isOpen)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown' && !open) {
              event.preventDefault();
              setOpen(true);
            }
          }}
          className={cn(
            'flex h-13 w-full cursor-pointer items-center gap-2.5 px-4 text-left outline-none',
            fieldBoxClasses({ error, filled: Boolean(selected), active: open }),
          )}
        >
          <span className="flex shrink-0 text-muted *:size-5">{selected?.icon ?? leftIcon}</span>
          <span className={cn('min-w-0 flex-1 truncate', selected ? 'text-ink' : 'text-muted')}>
            {selected?.label ?? placeholder}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn('size-5 shrink-0 text-muted transition-transform', open && 'rotate-180')}
          />
        </button>

        {open && (
          <ul
            id={listId}
            role="listbox"
            aria-labelledby={triggerId}
            onKeyDown={handleListKeyDown}
            className="flex flex-col gap-1 rounded-lg border border-border bg-white p-2"
          >
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <li key={option.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => choose(option.value)}
                    className={cn(
                      'flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-left transition-colors outline-none',
                      'focus-visible:ring-2 focus-visible:ring-primary',
                      isSelected ? 'bg-primary-soft' : 'hover:bg-surface',
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-sm text-primary *:size-5',
                        isSelected ? 'bg-white' : 'bg-surface',
                      )}
                    >
                      {option.icon}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-semibold text-ink">{option.label}</span>
                      {option.description && (
                        <span className="text-sm text-muted">{option.description}</span>
                      )}
                    </span>
                    {isSelected && <CircleCheck className="size-5 shrink-0 text-primary" />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Field>
  );
}
