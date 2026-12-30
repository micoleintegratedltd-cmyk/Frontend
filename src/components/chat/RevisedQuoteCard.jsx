import { Button, StatusPill } from '@/components/ui';
import { formatCurrency, formatDayHour } from '@/utils/format';
import { quoteUrl } from '@/utils/quoteLinks';

/** `offer` is what the message sent; `quote` is the quote as it is now. */
export default function RevisedQuoteCard({ offer, quote }) {
  const isNew = quote.status === 'revised' && quote.version === offer.version;
  return (
    <li className="flex w-full flex-col gap-3 self-start rounded-lg border border-primary bg-white p-4.5 sm:max-w-110">
      <div className="flex items-center justify-between gap-3">
        <span className="font-bold text-ink">Revised quote</span>
        {isNew && <StatusPill size="sm">New</StatusPill>}
      </div>
      <span className="text-lead font-extrabold text-primary">
        {formatCurrency(offer.total)} · {formatDayHour(offer.workAt)}
      </span>
      <Button to={quoteUrl(quote)} fullWidth>
        Review revised quote
      </Button>
    </li>
  );
}
