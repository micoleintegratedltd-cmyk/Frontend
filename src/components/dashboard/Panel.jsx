import { Card } from '@/components/ui';
import { cn } from '@/utils/cn';

/** White dashboard panel with a title row and an optional action (link) on the right. */
export default function Panel({ title, action, className, children }) {
  return (
    <Card as="section" rounded="xl" className={cn('flex flex-col gap-5 p-5 sm:p-6', className)}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-4">
          {title && <h2 className="text-lead font-bold text-ink">{title}</h2>}
          {action && <div className="shrink-0 whitespace-nowrap">{action}</div>}
        </div>
      )}
      {children}
    </Card>
  );
}
