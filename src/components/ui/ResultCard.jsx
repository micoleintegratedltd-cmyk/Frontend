import Card from './Card';
import DetailList from './DetailList';
import IconBadge from './IconBadge';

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
      <h1 className="text-result">{title}</h1>
      <p className="text-lead">{children}</p>
      {details ??
        (items && (
          <DetailList className="w-full rounded-lg bg-surface p-5 text-left" items={items} />
        ))}
      {actions}
    </Card>
  );
}
