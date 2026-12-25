import { CircleCheck, Clock, FileText, LayoutGrid, MessageCircle, Star } from 'lucide-react';
import RequestServiceButton from '@/components/providers/RequestServiceButton';
import { Alert, AppImage, Button, Card, StatusPill, TextLink } from '@/components/ui';
import { useSaveProvider } from '@/hooks/useSaveProvider';
import { ROUTES } from '@/routes/paths';
import { compareUrl } from '@/utils/compare';
import { cn } from '@/utils/cn';
import { formatWeekday } from '@/utils/format';
import { messageUrl } from '@/utils/messageLinks';

function Stats({ provider }) {
  const stats = [
    {
      icon: <Star className="text-warning" />,
      text: `${provider.rating} (${provider.reviewCount} reviews)`,
    },
    {
      icon: <CircleCheck className="text-success" />,
      text: `${provider.jobs.toLocaleString()} jobs completed`,
    },
    provider.repliesIn && {
      icon: <Clock className="text-primary" />,
      text: `Replies in ${provider.repliesIn}`,
    },
  ].filter(Boolean);
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold text-ink">
      {stats.map(({ icon, text }) => (
        <li key={text} className="flex items-center gap-1.5">
          <span className="flex *:size-4">{icon}</span>
          {text}
        </li>
      ))}
    </ul>
  );
}

/** `preview` (the owner viewing their own page) hides the actions. */
export default function ProviderHeader({ provider, preview = false }) {
  const { saved, busy, error, toggle } = useSaveProvider(provider.id, provider.saved);
  const justSaved = saved && !provider.saved;

  return (
    <>
      <Card rounded="xl" className="flex flex-col gap-4.5 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-4.5">
          <AppImage
            src={provider.image}
            alt=""
            className="size-22 shrink-0 rounded-full"
            imgClassName="object-cover"
          />
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <h1 className="text-2xl">{provider.name}</h1>
              {provider.verified && (
                <StatusPill size="sm" tone="success">
                  {provider.badge}
                </StatusPill>
              )}
              {provider.nextAvailable && (
                <StatusPill size="sm" dot={false}>
                  Available {formatWeekday(provider.nextAvailable)}
                </StatusPill>
              )}
            </div>
            <p>
              {provider.trade} · {provider.type} · {provider.areas} · {provider.experienceYears}{' '}
              years’ experience
            </p>
            <Stats provider={provider} />
          </div>
        </div>
        <div className={preview ? 'hidden' : 'grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap'}>
          <RequestServiceButton provider={provider} leftIcon={<FileText />} />
          <Button to={messageUrl(provider.id)} variant="secondary" leftIcon={<MessageCircle />}>
            Start chat
          </Button>
          <Button
            variant="secondary"
            leftIcon={<Star className={cn(saved && 'fill-primary text-primary')} />}
            aria-pressed={saved}
            loading={busy}
            onClick={toggle}
          >
            {saved ? 'Saved' : 'Save provider'}
          </Button>
          <Button
            to={compareUrl([provider.id, ...provider.similarIds])}
            variant="secondary"
            leftIcon={<LayoutGrid />}
          >
            Compare
          </Button>
        </div>
      </Card>
      {justSaved && (
        <Alert variant="success" title={`${provider.name} saved`}>
          <TextLink to={ROUTES.savedProviders} state={{ savedName: provider.name }}>
            View saved providers
          </TextLink>
        </Alert>
      )}
      {error && (
        <Alert variant="danger" title="We couldn’t update your saved providers">
          {error}
        </Alert>
      )}
    </>
  );
}
