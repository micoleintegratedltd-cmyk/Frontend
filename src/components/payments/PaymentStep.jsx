import { LockKeyhole, MapPin, RotateCw, ShieldCheck } from 'lucide-react';
import ProviderSummary from '@/components/providers/ProviderSummary';
import {
  Alert,
  Breadcrumbs,
  Card,
  DetailList,
  Divider,
  StatusPill,
  StepsBar,
} from '@/components/ui';
import { useAppConfig } from '@/hooks/useAppConfig';
import { ROUTES } from '@/routes/paths';
import { formatCurrency, formatDayHour, shortId } from '@/utils/format';

const PAYMENT_STEPS = ['Payment method', 'Pay', 'Confirmed'];

/** Without `step` there’s no step bar; `hideTitle` keeps the title for screen readers. */
export function PaymentStep({
  quote,
  crumbs,
  step,
  title,
  hideTitle = false,
  intro,
  banner,
  aside,
  children,
}) {
  return (
    <div className="flex flex-col">
      <Breadcrumbs
        items={
          crumbs ?? [
            { label: 'My projects', to: ROUTES.myProjects },
            { label: `#${shortId(quote.bookingId)}` },
            { label: 'Payment' },
          ]
        }
      />
      {step && (
        <div className="mt-6 sm:mt-8">
          <StepsBar steps={PAYMENT_STEPS} current={step} />
        </div>
      )}
      {hideTitle ? (
        <h1 className="sr-only">{title}</h1>
      ) : (
        <div className="mt-8 flex flex-col gap-2 sm:mt-15">
          <h1 className="text-3xl">{title}</h1>
          <p>{intro}</p>
        </div>
      )}
      {banner && <div className="mt-6">{banner}</div>}
      <div className="mt-6 flex flex-col gap-5 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">{children}</div>
        <aside className="flex flex-col gap-4 lg:w-95">{aside}</aside>
      </div>
    </div>
  );
}

/** Before the initial quote is paid, the date shown is the site visit. */
export function BookingSummary({ quote, title, items, totalLabel = 'Total', children }) {
  return (
    <Card as="section" rounded="xl" className="flex flex-col gap-4 p-5 sm:p-6">
      <h2 className="text-lead font-bold text-ink">
        {title ?? `Booking #${shortId(quote.bookingId)}`}
      </h2>
      <ProviderSummary provider={quote.provider} />
      <Divider />
      <DetailList
        items={
          items ?? [
            { label: 'Service', value: quote.service },
            {
              label: 'Date',
              value:
                quote.stage === 'payment'
                  ? 'Site visit booked after payment'
                  : formatDayHour(quote.workAt, ' · '),
            },
          ]
        }
      />
      <Divider />
      <p className="flex items-center justify-between gap-4 font-bold text-ink">
        {totalLabel}
        <span className="text-2xl font-extrabold tracking-tight text-primary">
          {formatCurrency(quote.total)}
        </span>
      </p>
      {children}
    </Card>
  );
}

/** How escrow works for this booking (`checkout` uses the checkout page wording). */
export function GoodToKnow({ quote, checkout = false }) {
  const { shortName } = quote.provider;
  const notes = [
    {
      icon: <LockKeyhole />,
      text: 'Your money stays in escrow until you confirm the job is done.',
    },
    {
      icon: <MapPin />,
      text: `Your quote includes ${shortName}’s transport fare for the site visit.`,
    },
    {
      icon: <RotateCw />,
      text: checkout
        ? `If the job is cancelled or there’s a disagreement, ${shortName}’s transport fare is paid to them from escrow and the rest is refunded to you. AskMico decides any other split.`
        : `If the job is cancelled or there’s a disagreement, ${shortName}’s ${formatCurrency(quote.transportFee)} transport fare is not refunded. The rest is refunded to you. AskMico decides any other split.`,
    },
  ];
  return (
    <Card as="section" rounded="xl" className="flex flex-col gap-3 p-5 sm:p-6">
      <h2 className="text-lead font-bold text-ink">Good to know before you pay</h2>
      <ul className="flex flex-col gap-3 text-sm">
        {notes.map(({ icon, text }) => (
          <li key={text} className="flex gap-3">
            <span className="flex shrink-0 text-primary *:size-5" aria-hidden="true">
              {icon}
            </span>
            {text}
          </li>
        ))}
      </ul>
    </Card>
  );
}

const CHECKOUT_STEPS = [
  'Tap “Continue to secure checkout”',
  'Pay with card, bank transfer or USSD on the partner page',
  'Return to AskMico. Your escrow is confirmed automatically',
];

/** What happens on the payment partner’s checkout. */
export function SecureCheckout({ steps = CHECKOUT_STEPS }) {
  const { config } = useAppConfig();
  const payments = config?.payments;
  return (
    <Card as="section" rounded="xl" className="flex flex-col gap-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lead font-bold text-ink">Secure checkout</h2>
        {payments?.payaza?.mode === 'test' && (
          <StatusPill tone="warning" size="sm">
            Payaza test mode
          </StatusPill>
        )}
      </div>
      {payments && !payments.checkout && (
        <Alert variant="warning" title="Online payments are paused">
          Card and bank payments aren’t available right now. Try again later.
        </Alert>
      )}
      <div className="flex items-center gap-4 rounded-md bg-primary-soft p-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-sm bg-white text-primary">
          <ShieldCheck className="size-5" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-1">
          <p className="font-semibold text-ink">You’ll be taken to our payment partner</p>
          <p className="text-sm">
            AskMico never sees or stores your card details. When payment succeeds you’ll come
            straight back here.
          </p>
        </div>
      </div>
      <ol className="flex list-inside list-decimal flex-col gap-2 text-sm">
        {steps.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ol>
    </Card>
  );
}
