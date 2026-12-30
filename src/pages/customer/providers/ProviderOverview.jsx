import { ArrowRight } from 'lucide-react';
import { AppImage, Card, DetailList, StatusPill, TextLink } from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { getProviderReviews } from '@/services/providerService';
import { formatDay, formatHour } from '@/utils/format';
import RequestCard from './RequestCard';
import Stars from './Stars';

const REVIEWS_TAB = '?tab=reviews';

function Section({ title, action, children }) {
  return (
    <Card as="section" rounded="xl" className="flex flex-col gap-3.5 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lead font-bold text-ink">{title}</h2>
        {action}
      </div>
      {children}
    </Card>
  );
}

function RecentReviews({ provider }) {
  const { data } = useServiceData(getProviderReviews, { id: provider.id, limit: 2 });
  return (
    <Section
      title="Recent reviews"
      action={
        <TextLink to={REVIEWS_TAB} rightIcon={<ArrowRight />}>
          Read all {provider.reviewCount}
        </TextLink>
      }
    >
      <ul className="flex flex-col gap-4">
        {data?.reviews.map((review) => (
          <li key={review.id} className="flex flex-col gap-0.5 rounded-md bg-surface px-4 py-3">
            <span className="flex items-start justify-between gap-3">
              <span className="text-sm font-bold text-ink">
                {review.author} <Stars count={review.stars} />
              </span>
              <span className="shrink-0 text-footer text-muted">{review.ago}</span>
            </span>
            <span className="text-sm">{review.short ?? review.text}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** `preview` (the owner viewing their own page) leaves out the request card. */
export default function ProviderOverview({ provider, preview = false }) {
  return (
    <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <Section title="About">
          <p>{provider.about}</p>
        </Section>
        <Section title="Services offered">
          <ul className="flex flex-wrap gap-2">
            {provider.services.map(({ name }, index) => (
              <li
                key={`${index}-${name}`}
                className="flex h-9.5 items-center rounded-full border border-border px-3.5 text-sm"
              >
                {name}
              </li>
            ))}
          </ul>
        </Section>
        <Section
          title="Portfolio"
          action={
            <TextLink to={REVIEWS_TAB} rightIcon={<ArrowRight />}>
              See all {provider.portfolioCount}
            </TextLink>
          }
        >
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {provider.portfolio.slice(0, 4).map((image, index) => (
              <AppImage
                key={image}
                src={image}
                alt={`Work by ${provider.name} ${index + 1}`}
                className="h-27.5 rounded-md"
              />
            ))}
          </div>
        </Section>
        <RecentReviews provider={provider} />
      </div>

      <aside className="flex flex-col gap-4 xl:w-100">
        <Section title="Trust at a glance">
          <DetailList
            items={[
              {
                label: 'Verification',
                value: (
                  <StatusPill size="sm" tone={provider.verified ? 'success' : 'neutral'}>
                    {provider.profileVerification}
                  </StatusPill>
                ),
              },
              { label: 'Rating', value: `${provider.rating} / 5` },
              { label: 'Completed jobs', value: provider.jobs.toLocaleString() },
              {
                label: 'Response rate',
                value:
                  provider.responseRate == null
                    ? 'Not enough jobs yet'
                    : `${provider.responseRate}%`,
              },
              { label: 'Member since', value: provider.memberSince },
            ]}
          />
        </Section>
        <Section title="Contact & availability">
          <DetailList
            items={[
              { label: 'Service area', value: provider.serviceArea },
              { label: 'Working hours', value: provider.hours || '—' },
              {
                label: 'Next available',
                value: provider.nextAvailable
                  ? `${formatDay(provider.nextAvailable)}, ${formatHour(provider.nextAvailable)}`
                  : '—',
              },
              { label: 'Phone', value: 'Shown after booking' },
            ]}
          />
        </Section>
        {!preview && (
          <RequestCard
            provider={provider}
            title={`Does ${provider.shortName} fit your job?`}
            action="Yes, request a service"
          />
        )}
      </aside>
    </div>
  );
}
