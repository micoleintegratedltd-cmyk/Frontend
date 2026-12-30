import { CircleAlert, MessageCircle } from 'lucide-react';
import { Button, Card, DetailList, StatusPill } from '@/components/ui';
import { formatCurrency, formatDayTime } from '@/utils/format';
import { messageUrl } from '@/utils/messageLinks';

/** Page title with a status pill and a muted intro. `status` = { label, tone } (optional). */
export function RecordHeader({ title, status, children }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-3xl">{title}</h1>
        {status && (
          <StatusPill size="sm" tone={status.tone}>
            {status.label}
          </StatusPill>
        )}
      </div>
      <p className="text-muted">{children}</p>
    </div>
  );
}

export function Columns({ aside, children }) {
  return (
    <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-4">{children}</div>
      <aside className="flex flex-col gap-4 xl:w-90">{aside}</aside>
    </div>
  );
}

/** Small card with an optional uppercase title (`bold`: a bold sentence-case one). */
export function BookingCard({ title, bold = false, children }) {
  return (
    <Card as="section" className="flex flex-col gap-2.5 p-4">
      {title && (
        <h2
          className={bold ? 'text-lead font-bold text-ink' : 'text-overline text-muted uppercase'}
        >
          {title}
        </h2>
      )}
      {children}
    </Card>
  );
}

export function SiteVisitCard({ booking }) {
  return (
    <BookingCard title="Site visit">
      <DetailList
        items={[
          { label: 'When', value: formatDayTime(booking.visitAt), strong: true },
          { label: 'Where', value: booking.project.addressLabel },
          { label: 'Who', value: booking.provider.name },
        ]}
      />
    </BookingCard>
  );
}

/** The initial quote is already in escrow; what happens to it if the customer cancels. */
export function PaymentNote({ booking }) {
  const { quote, provider } = booking;
  return (
    <p className="flex items-center gap-3 rounded-md bg-border/40 p-3.5 text-sm text-muted">
      <CircleAlert className="size-5 shrink-0" aria-hidden="true" />
      Your {formatCurrency(quote.escrow)} is already in escrow. If you cancel after the visit,{' '}
      {provider.shortName}’s {formatCurrency(quote.transportFee)} transport fare is paid to them and
      the rest is refunded.
    </p>
  );
}

export function ProviderCard({ provider }) {
  return (
    <BookingCard title="Provider">
      <DetailList
        items={[
          { label: 'Name', value: provider.name, strong: true },
          { label: 'Type', value: `${provider.type} · ${provider.trade}` },
          {
            label: 'Rating',
            value: `★ ${provider.rating} · ${provider.jobs.toLocaleString()} jobs`,
          },
        ]}
      />
    </BookingCard>
  );
}

export function MessageButton({ provider }) {
  return (
    <Button to={messageUrl(provider.id)} variant="secondary" fullWidth leftIcon={<MessageCircle />}>
      Message {provider.shortName}
    </Button>
  );
}

export function ActionRow({ children }) {
  return <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">{children}</div>;
}
