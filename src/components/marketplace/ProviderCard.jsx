import { BadgeCheck, Star } from 'lucide-react';
import { Link } from 'react-router';
import { AppImage } from '@/components/ui';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/utils/format';

const TAG_TONES = {
  success: 'bg-success-soft text-success',
  primary: 'bg-primary-soft text-primary',
  neutral: 'bg-surface text-ink',
};

export default function ProviderCard({ provider, to, imageClassName = 'h-55' }) {
  return (
    <Link
      to={to}
      className="flex flex-col overflow-hidden rounded-lg border border-border bg-white transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <AppImage src={provider.image} alt="" className={cn('w-full', imageClassName)} />
      <div className="flex flex-1 flex-col gap-2 px-4.5 pt-4 pb-4.5">
        <h3 className="flex items-center gap-2 text-lead font-bold text-ink">
          {provider.name}
          {provider.verified && (
            <BadgeCheck className="size-4.5 shrink-0 text-primary" aria-label="Verified" />
          )}
        </h3>
        <p className="text-sm text-muted">
          {provider.trade} · {provider.type}
        </p>
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 text-sm font-medium text-ink">
            <Star className="size-4 text-warning" aria-hidden="true" />
            {provider.rating} ({provider.reviewCount})<span className="sr-only">reviews</span>
          </span>
          <span className="text-control font-bold text-primary">
            From {formatCurrency(provider.priceFrom)}
          </span>
        </div>
        {provider.tag && (
          <span
            className={cn(
              'mt-0.5 self-start rounded-full px-2.5 py-1 text-footer font-semibold',
              TAG_TONES[provider.tag.tone] ?? TAG_TONES.neutral,
            )}
          >
            {provider.tag.label}
          </span>
        )}
      </div>
    </Link>
  );
}
