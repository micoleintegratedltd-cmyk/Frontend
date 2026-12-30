import { BadgeCheck, MapPin, Star } from 'lucide-react';
import { generatePath, Link } from 'react-router';
import { AppImage, StatusPill } from '@/components/ui';
import { ROUTES } from '@/routes/paths';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/utils/format';

/** The whole card opens the profile; `action` sits above that link. */
export default function ProviderTile({ provider, action, className }) {
  return (
    <article
      className={cn(
        'relative flex flex-col gap-3 rounded-lg border border-border bg-white p-4.5 transition-colors focus-within:border-primary hover:border-primary/40',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <AppImage
          src={provider.image}
          alt=""
          className="size-12 shrink-0 rounded-full"
          imgClassName="object-cover"
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="flex items-start gap-1 font-bold text-ink">
            <Link
              to={generatePath(ROUTES.providerProfile, { id: provider.id })}
              className="min-w-0 outline-none after:absolute after:inset-0 after:rounded-lg"
            >
              {provider.name}
            </Link>
            {provider.verified && (
              <BadgeCheck className="mt-1 size-4 shrink-0 text-primary" aria-label="Verified" />
            )}
          </h3>
          <p className="truncate text-label font-normal text-muted">
            {provider.trade} · {provider.type}
          </p>
        </div>
        {action && <div className="relative z-10 shrink-0 self-start">{action}</div>}
      </div>

      <p className="flex items-center gap-5 text-sm text-ink">
        <span className="flex items-center gap-1.5">
          <Star className="size-4 text-warning" aria-hidden="true" />
          {provider.rating} ({provider.reviewCount})<span className="sr-only"> reviews</span>
        </span>
        <span className="flex items-center gap-1.5">
          <MapPin className="size-4 text-muted" aria-hidden="true" />
          {provider.distanceKm.toFixed(1)} km
        </span>
      </p>

      {provider.priceFrom && (
        <div className="flex items-center justify-between gap-1">
          <span className="font-bold whitespace-nowrap text-primary">
            From {formatCurrency(provider.priceFrom)}
          </span>
          {provider.tag && (
            <StatusPill tone={provider.tag.tone} size="sm" dot={false}>
              {provider.tag.label}
            </StatusPill>
          )}
        </div>
      )}
    </article>
  );
}
