import { cn } from '@/utils/cn';

/** `className` styles the card, `contentClassName` the wrapper around the children. */
export default function OnboardingSection({
  title,
  description,
  action,
  className,
  contentClassName,
  children,
}) {
  const hasHeader = title || description || action;

  return (
    <section className={cn('rounded-xl border border-border bg-white p-5 sm:p-6', className)}>
      {hasHeader && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
          <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1">
            {title && <h2 className="text-lead font-bold text-ink">{title}</h2>}
            {description && <p className="text-sm text-muted">{description}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={contentClassName}>{children}</div>
    </section>
  );
}
