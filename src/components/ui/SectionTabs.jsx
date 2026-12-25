import { Link } from 'react-router';
import { cn } from '@/utils/cn';

/** Underlined page tabs that are links, with an optional count ("Jobs · Quotes"). */
export default function SectionTabs({ label, items, current }) {
  return (
    <nav aria-label={label} className="flex gap-7 border-b border-border">
      {items.map((item) => (
        <Link
          key={item.value}
          to={item.to}
          aria-current={current === item.value ? 'page' : undefined}
          className={cn(
            '-mb-px flex items-center gap-2 border-b-2 pb-3 font-semibold transition-colors',
            current === item.value
              ? 'border-primary text-primary'
              : 'border-transparent text-muted hover:text-ink',
          )}
        >
          {item.label}
          {item.count != null && (
            <span
              className={cn(
                'rounded-xs px-1.5 text-footer',
                current === item.value ? 'bg-primary-soft' : 'bg-surface',
              )}
            >
              {item.count}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
