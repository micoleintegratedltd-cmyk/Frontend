import { cn } from '@/utils/cn';

export default function DetailList({ items, className }) {
  return (
    <dl className={cn('flex flex-col gap-3', className)}>
      {items.map((item) => (
        <div key={item.label} className="flex items-start justify-between gap-6">
          <dt className={cn('shrink-0', item.strong ? 'font-semibold text-ink' : 'text-muted')}>
            {item.label}
          </dt>
          <dd
            className={cn(
              'min-w-0 text-right text-ink',
              item.strong ? 'text-lead font-bold' : 'font-semibold',
            )}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
