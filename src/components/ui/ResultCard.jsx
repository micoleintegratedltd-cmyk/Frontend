import Card from './Card';
import DetailList from './DetailList';
import IconBadge from './IconBadge';

/**
 * Centred "it's done" card: round icon, title, text, details and buttons (PJ6, RQ2, QR2, PY3, PY5, P5).
 * <ResultCard icon={<Send />} tone="primary" title="Request sent" items={[{ label, value }]}
 *             actions={<Button fullWidth>…</Button>}>text</ResultCard>
 * `details` replaces the label / value list with any content (e.g. a status list).
 */
export default function ResultCard({
  icon,
  tone = 'primary',
  title,
  items,
  details,
  actions,
  children,
}) {
  return (
    <Card
      rounded="xl"
      className="mx-auto mt-2 flex w-full max-w-140 flex-col items-center gap-5 p-6 text-center sm:mt-6"
    >
      <IconBadge icon={icon} tone={tone} round />
      <h1 className="text-3xl">{title}</h1>
      <p className="text-lead">{children}</p>
      {details ??
        (items && (
          <DetailList className="w-full rounded-lg bg-surface p-5 text-left" items={items} />
        ))}
      {actions}
    </Card>
  );
}
