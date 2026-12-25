import { ProgressBar } from '@/components/ui';

/** `label` and `summary` replace the default left and right text. */
export default function TaskProgress({ done, total, label, summary }) {
  const percent = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className="flex flex-col gap-2">
      <p className="flex justify-between gap-4 font-semibold text-ink">
        {label ?? `${done} of ${total} tasks done`}
        <span className="text-primary">{summary ?? `${percent}%`}</span>
      </p>
      <ProgressBar value={percent} label="Tasks done" className="h-2" />
    </div>
  );
}
