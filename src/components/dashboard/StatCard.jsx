import { Card } from '@/components/ui';

export default function StatCard({ icon, label, value, note }) {
  return (
    <Card rounded="xl" className="flex flex-col gap-3 p-4 sm:p-5">
      <span className="flex items-center gap-3 text-sm">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-primary-soft text-primary *:size-4.5">
          {icon}
        </span>
        {label}
      </span>
      <span className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{value}</span>
      <span className="text-sm">{note}</span>
    </Card>
  );
}
