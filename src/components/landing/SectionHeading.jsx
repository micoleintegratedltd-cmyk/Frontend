import { cn } from '@/utils/cn';

export default function SectionHeading({
  eyebrow,
  title,
  intro,
  action,
  as: Title = 'h2',
  size = 'title',
  className,
}) {
  return (
    <div
      className={cn('flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between', className)}
    >
      <div className="flex flex-col gap-2">
        {eyebrow && (
          <p className="text-label font-bold tracking-wider text-primary uppercase">{eyebrow}</p>
        )}
        <Title
          className={cn(
            'text-3xl font-extrabold tracking-tight text-ink',
            size === 'headline' ? 'sm:text-headline' : 'sm:text-title',
          )}
        >
          {title}
        </Title>
        {intro && <p className="text-lead">{intro}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
