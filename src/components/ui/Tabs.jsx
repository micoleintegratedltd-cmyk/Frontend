import { useEffect, useRef } from 'react';
import { cn } from '@/utils/cn';

/**
 * Segmented tabs (project page, provider profile); scrolls sideways on small screens,
 * keeping the current tab in view.
 * <Tabs label="Project sections" tabs={[{ value, label }]} current={tab} onChange={setTab} />
 */
export default function Tabs({ label, tabs, current, onChange }) {
  const scrollerRef = useRef(null);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const tab = scroller.querySelector('[aria-selected="true"]');
    if (!tab) return;
    const box = scroller.getBoundingClientRect();
    const { left, width } = tab.getBoundingClientRect();
    scroller.scrollLeft += left + width / 2 - (box.left + box.width / 2);
  }, [current]);

  return (
    <div
      ref={scrollerRef}
      className="max-w-full self-start overflow-x-auto rounded-lg border border-border bg-white p-1"
    >
      <div role="tablist" aria-label={label} className="flex gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={current === tab.value}
            onClick={() => onChange(tab.value)}
            className={cn(
              'h-9 cursor-pointer rounded-md px-3.5 text-control font-medium whitespace-nowrap transition-colors',
              current === tab.value ? 'bg-primary text-white' : 'text-ink hover:bg-surface',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}
