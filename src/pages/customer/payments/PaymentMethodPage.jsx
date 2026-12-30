import { useState } from 'react';
import { CircleAlert, Landmark, ShieldCheck } from 'lucide-react';
import { generatePath } from 'react-router';
import { Alert, Button, Card, ChoiceCard } from '@/components/ui';
import { useAppConfig } from '@/hooks/useAppConfig';
import { ROUTES } from '@/routes/paths';
import { formatCurrency } from '@/utils/format';
import CheckoutGate from './CheckoutGate';
import { BookingSummary, GoodToKnow, PaymentStep } from '@/components/payments/PaymentStep';

const METHODS = [
  {
    route: ROUTES.quotePayEscrow,
    icon: <ShieldCheck />,
    title: 'Pay online into escrow (recommended)',
    description:
      'Card, bank or USSD on our payment partner’s secure checkout. Funds are held until you confirm the job is complete.',
  },
  {
    route: ROUTES.quotePayTransfer,
    icon: <Landmark />,
    title: 'Bank transfer to AskMico escrow',
    description:
      'Transfer to AskMico’s escrow account yourself, then upload your receipt so we can confirm it.',
  },
];

/** The provider's transport fare isn't refunded once they've visited. */
function TransportNotice({ quote }) {
  const fee = formatCurrency(quote.transportFee);
  const { shortName } = quote.provider;
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-warning bg-warning-soft p-4 sm:flex-row sm:items-center sm:p-5">
      <CircleAlert className="size-5 shrink-0 text-warning" aria-hidden="true" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="font-bold text-warning">Notice: {fee} of this payment is not refundable</p>
        <p className="text-ink">
          This is {shortName}’s transport fare from the quote. If you cancel after the site visit,
          or there’s a disagreement, it is paid to {shortName} from escrow and the other{' '}
          {formatCurrency(quote.total - quote.transportFee)} is refunded to you.
        </p>
      </div>
      <p className="flex shrink-0 flex-col items-center rounded-md border border-warning bg-white px-4 py-2 text-warning">
        <span className="text-lead font-bold">{fee}</span>
        <span className="text-footer">Non-refundable</span>
      </p>
    </div>
  );
}

/** Bank transfer only shows when the payment settings offer it (the API has none yet). */
const methodsFor = (config) =>
  config?.payments?.bankTransfer === false
    ? METHODS.filter((method) => method.route !== ROUTES.quotePayTransfer)
    : METHODS;

function PaymentMethod({ quote }) {
  const { config } = useAppConfig();
  const methods = methodsFor(config);
  const [route, setRoute] = useState(METHODS[0].route);
  const { shortName } = quote.provider;

  return (
    <PaymentStep
      quote={quote}
      step={1}
      title="How would you like to pay?"
      intro={`Every AskMico payment goes into escrow. ${shortName} is paid only after you confirm the job is done, so your money is always protected.`}
      banner={<TransportNotice quote={quote} />}
      aside={
        <>
          <BookingSummary quote={quote}>
            <p className="flex items-center justify-between gap-4 rounded-md bg-warning-soft px-4 py-3 text-sm font-semibold text-warning">
              Not refundable (transport fare)
              <span>{formatCurrency(quote.transportFee)}</span>
            </p>
            <Button to={generatePath(route, { id: quote.id })} fullWidth>
              Continue to payment
            </Button>
          </BookingSummary>
          <GoodToKnow quote={quote} />
        </>
      }
    >
      <Card
        rounded="xl"
        role="radiogroup"
        aria-label="Payment method"
        className="flex flex-col gap-3 p-5 sm:p-6"
      >
        {methods.map((method) => (
          <ChoiceCard
            key={method.route}
            name="payment-method"
            icon={method.icon}
            title={method.title}
            description={method.description}
            checked={route === method.route}
            onChange={() => setRoute(method.route)}
          />
        ))}
      </Card>
      <Alert variant="info" title="You never pay providers directly">
        Paying outside AskMico isn’t allowed. It keeps you covered by escrow and lets our team help
        if anything goes wrong.
      </Alert>
    </PaymentStep>
  );
}

export default function PaymentMethodPage() {
  return <CheckoutGate>{({ quote }) => <PaymentMethod quote={quote} />}</CheckoutGate>;
}
