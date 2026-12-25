import { useId, useState } from 'react';
import { cn } from '@/utils/cn';
import Input from './Input';

/** The caller filters `options`; `onSelect(option)` runs when one is picked. */
export default function ComboBox({
  value,
  onChange,
  options,
  onSelect,
  emptyText,
  disabled,
  ...props
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const showList = open && !disabled && (options.length > 0 || Boolean(emptyText && value));

  const pick = (option) => {
    onSelect(option);
    setOpen(false);
    setActive(-1);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((current) => (current + step + options.length) % Math.max(options.length, 1));
    } else if (event.key === 'Enter' && showList && options[active]) {
      event.preventDefault();
      pick(options[active]);
    } else if (event.key === 'Escape' && showList) {
      event.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div className="relative">
      <Input
        {...props}
        value={value}
        disabled={disabled}
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={listId}
        aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
      />
      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-20 mt-1.5 flex max-h-64 flex-col overflow-y-auto rounded-md border border-border bg-white py-1.5 shadow-md"
        >
          {options.length === 0 && <li className="px-4 py-2.5 text-sm text-muted">{emptyText}</li>}
          {options.map((option, index) => (
            <li
              key={option.value}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              // Keeps focus in the field so the click lands before the list closes.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => pick(option)}
              onMouseEnter={() => setActive(index)}
              className={cn(
                'flex cursor-pointer flex-col px-4 py-2.5 text-control text-ink',
                index === active && 'bg-primary-soft',
              )}
            >
              {option.label}
              {option.description && (
                <span className="text-sm text-muted">{option.description}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
