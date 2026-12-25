import { cn } from '@/utils/cn';

export default function ChoiceCard({
  type = 'radio',
  icon,
  title,
  description,
  checked = false,
  dotSide = 'left',
  iconTile = false,
  className,
  ...props
}) {
  return (
    <label
      className={cn(
        'flex cursor-pointer items-center gap-4 rounded-md border px-4.5 py-4 transition-colors',
        'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary',
        'has-disabled:cursor-not-allowed has-disabled:opacity-60',
        checked
          ? 'border-primary bg-primary-soft'
          : 'border-border bg-white hover:border-primary/40',
        className,
      )}
    >
      <input type={type} checked={checked} className="sr-only" {...props} />
      <span
        aria-hidden="true"
        className={cn(
          'size-5 shrink-0 rounded-full bg-white',
          checked ? 'border-6 border-primary' : 'border-2 border-border',
          dotSide === 'right' && 'order-last ml-auto',
        )}
      />
      {icon && (
        <span
          className={cn(
            'flex shrink-0 items-center justify-center *:size-5',
            checked ? 'text-primary' : 'text-muted',
            iconTile && 'size-9 rounded-sm',
            iconTile && (checked ? 'bg-white' : 'bg-surface'),
          )}
        >
          {icon}
        </span>
      )}
      <span className="flex min-w-0 flex-col">
        <span className="font-semibold text-ink">{title}</span>
        {description && <span className="text-sm text-muted">{description}</span>}
      </span>
    </label>
  );
}
