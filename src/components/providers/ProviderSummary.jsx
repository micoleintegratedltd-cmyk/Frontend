import { CircleCheck } from 'lucide-react';
import { AppImage } from '@/components/ui';

/** Photo, name with the verified tick, and "Plumber · Individual artisan · ★ 4.9". */
export default function ProviderSummary({ provider }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <AppImage src={provider.image} alt="" className="size-11 shrink-0 rounded-full" />
      <div className="flex min-w-0 flex-col">
        <span className="flex items-center gap-2 font-bold text-ink">
          <span className="truncate">{provider.name}</span>
          {provider.verified && (
            <CircleCheck className="size-4 shrink-0 text-primary" aria-label="Verified" />
          )}
        </span>
        <span className="text-sm text-muted">
          {provider.trade} · {provider.type} · ★ {provider.rating}
        </span>
      </div>
    </div>
  );
}
