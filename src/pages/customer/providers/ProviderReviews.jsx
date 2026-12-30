import { useState } from 'react';
import { AppImage, Button, Card, Chip, LoadError, ProgressBar } from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { getProviderReviews } from '@/services/providerService';
import RequestCard from './RequestCard';
import Stars from './Stars';

const PAGE_SIZE = 3;
const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'photos', label: 'With photos' },
  { value: 'five-stars', label: '5 stars' },
  { value: 'recent', label: 'Recent' },
];

function Review({ review }) {
  return (
    <li className="flex flex-col gap-2 border-t border-border pt-3 pb-6">
      <div className="flex items-start justify-between gap-3">
        <span className="font-bold text-ink">
          {review.author} <Stars count={review.stars} />
        </span>
        <span className="shrink-0 text-footer text-muted">{review.ago}</span>
      </div>
      <p>{review.text}</p>
      {review.photos.length > 0 && (
        <div className="flex gap-2">
          {review.photos.map((photo, index) => (
            <AppImage
              key={photo}
              src={photo}
              alt={`Photo ${index + 1} from ${review.author}`}
              className="h-14 w-18 rounded-sm"
            />
          ))}
        </div>
      )}
    </li>
  );
}

function ReviewList({ provider }) {
  const [filter, setFilter] = useState('all');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const { data, error, loading } = useServiceData(getProviderReviews, {
    id: provider.id,
    filter,
    limit,
  });

  return (
    <Card as="section" rounded="xl" className="flex flex-col gap-4 p-5 sm:p-6">
      <h2 className="text-lead font-bold text-ink">Reviews ({provider.reviewCount})</h2>
      <div role="group" aria-label="Filter reviews" className="flex flex-wrap gap-2">
        {FILTERS.map((option) => (
          <Chip
            key={option.value}
            selected={filter === option.value}
            onClick={() => {
              setFilter(option.value);
              setLimit(PAGE_SIZE);
            }}
          >
            {option.label}
          </Chip>
        ))}
      </div>
      {error && <LoadError title="We couldn’t load the reviews" error={error} />}
      {data?.reviews.length === 0 && <p className="text-muted">No reviews match this filter.</p>}
      <ul aria-busy={loading}>
        {data?.reviews.map((review) => (
          <Review key={review.id} review={review} />
        ))}
      </ul>
      {data?.hasMore && (
        <Button
          variant="ghost"
          className="self-start"
          onClick={() => setLimit((current) => current + PAGE_SIZE)}
        >
          Show more reviews
        </Button>
      )}
    </Card>
  );
}

function RatingSummary({ provider }) {
  const total = Object.values(provider.ratingBreakdown).reduce((sum, count) => sum + count, 0);
  return (
    <Card as="section" rounded="xl" className="flex flex-col gap-4 p-5 sm:p-6">
      <h2 className="text-lead font-bold text-ink">Rating summary</h2>
      <p className="text-display text-ink">{provider.rating}</p>
      <p className="font-semibold text-warning">★★★★★ · {provider.reviewCount} reviews</p>
      <ul className="flex flex-col gap-3.5">
        {[5, 4, 3, 2, 1].map((stars) => (
          <li key={stars} className="flex items-center gap-2.5 text-sm font-medium text-ink">
            <span className="w-5 shrink-0">{stars}★</span>
            <ProgressBar
              tone="warning"
              value={Math.round((provider.ratingBreakdown[stars] / total) * 100)}
              label={`${stars}-star reviews`}
            />
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function ProviderReviews({ provider }) {
  return (
    <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <Card as="section" rounded="xl" className="flex flex-col gap-4 p-5 sm:p-6">
          <h2 className="text-lead font-bold text-ink">Work gallery ({provider.portfolioCount})</h2>
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-4 sm:grid-cols-3">
            {provider.portfolio.map((image, index) => (
              <AppImage
                key={image}
                src={image}
                alt={`Work by ${provider.name} ${index + 1}`}
                className="h-32.5 rounded-md"
              />
            ))}
          </div>
        </Card>
        <ReviewList provider={provider} />
      </div>
      <aside className="flex flex-col gap-4 xl:w-100">
        <RatingSummary provider={provider} />
        <RequestCard
          provider={provider}
          title="Do you want to request a service?"
          action="Request a service"
        />
      </aside>
    </div>
  );
}
