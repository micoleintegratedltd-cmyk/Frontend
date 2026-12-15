import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn';

export default function Modal({
  open,
  onClose,
  icon,
  title,
  description,
  centered = false,
  className,
  children,
}) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="m-auto w-full max-w-135 bg-transparent p-5 backdrop:bg-ink/50"
    >
      <div
        className={cn(
          'relative flex flex-col gap-5 rounded-xl bg-white p-6 shadow-xl sm:p-7',
          className,
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-5 right-5 flex size-10 cursor-pointer items-center justify-center rounded-md bg-surface text-muted transition-colors hover:text-ink"
        >
          <X className="size-5" />
        </button>
        <div
          className={cn(
            'flex',
            description ? 'gap-3 pr-10' : 'flex-col gap-5',
            centered && 'items-center text-center',
          )}
        >
          {icon}
          <div className="flex min-w-0 flex-col gap-1">
            <h2
              id={titleId}
              className={cn(
                'font-bold tracking-tight text-ink',
                description ? 'text-xl' : 'text-2xl',
                !description && (centered ? 'px-10' : 'pr-10'),
              )}
            >
              {title}
            </h2>
            {description && <p className="text-control text-muted">{description}</p>}
          </div>
        </div>
        {children}
      </div>
    </dialog>
  );
}
