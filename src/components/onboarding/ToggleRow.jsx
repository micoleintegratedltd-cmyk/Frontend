import { Switch } from '@/components/ui';
import { cn } from '@/utils/cn';

/** `tile` puts the icon on a soft tile. */
export default function ToggleRow({ icon, title, description, checked, onChange, tile = false }) {
  return (
    <div className="flex items-center gap-4 py-4">
      <span
        className={cn(
          'flex shrink-0 text-primary *:size-5',
          tile && 'size-10 items-center justify-center rounded-sm bg-primary-soft',
        )}
      >
        {icon}
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="font-semibold text-ink">{title}</span>
        {description && <span className="text-sm text-muted">{description}</span>}
      </div>
      <Switch checked={checked} onChange={onChange} label={title} />
    </div>
  );
}
