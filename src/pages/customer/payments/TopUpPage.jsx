import { useState } from 'react';
import { generatePath, Navigate, useNavigate } from 'react-router';
import { Alert, Button, Card, ChoiceCard } from '@/components/ui';
import { checkoutMethods } from '@/constants/checkoutMethods';
import { ROUTES } from '@/routes/paths';
import { payTopUp } from '@/services/paymentService';
import { formatCurrency, shortId } from '@/utils/format';
import { BookingSummary, PaymentStep, SecureCheckout } from '@/components/payments/PaymentStep';
import CheckoutGate from './CheckoutGate';
import { errorMessage } from '@/utils/errors';

function TopUp({ quote, walletBalance }) {
  const navigate = useNavigate();
  const [method, setMethod] = useState('card');
  const [state, setState] = useState({ paying: false, error: '' });
  const { revision, provider } = quote;
  const quoteUrl = generatePath(ROUTES.quote, { id: quote.id });

  // Mock mode skips Payaza's checkout (see payTopUp).
  const handlePay = async () => {
    setState({ paying: true, error: '' });
    try {
      const { checkoutUrl } = await payTopUp({ quoteId: quote.id, method });
      if (checkoutUrl) {
        window.location.assign(checkoutUrl);
        return;
      }
      navigate(generatePath(ROUTES.quoteTopUpDone, { id: quote.id }), { replace: true });
    } catch (error) {
      setState({ paying: false, error: errorMessage(error) });
    }
  };

  return (
    <PaymentStep
      quote={{ ...quote, total: revision.topUp }}
      crumbs={[
        { label: 'My projects', to: ROUTES.myProjects },
        { label: `#${shortId(quote.id)}`, to: quoteUrl },
        { label: 'Top up escrow' },
      ]}
      step={2}
      title="Top up escrow"
      intro={`Add ${formatCurrency(revision.topUp)} for the revised quote. The money goes into AskMico escrow and ${provider.shortName}’s work day is confirmed as soon as it arrives.`}
      aside={
        <BookingSummary
          quote={{ ...quote, total: revision.topUp }}
          title="Escrow top-up"
          items={[
            { label: 'Initial quote', value: formatCurrency(revision.previousTotal) },
            { label: 'Revised quote', value: formatCurrency(revision.total) },
          ]}
          totalLabel="Top up"
        >
          {state.error && (
            <Alert variant="danger" title="Payment didn’t go through">
              {state.error}
            </Alert>
          )}
          <Button fullWidth loading={state.paying} onClick={handlePay}>
            Continue to secure checkout
          </Button>
        </BookingSummary>
      }
    >
      <Card as="section" rounded="xl" className="flex flex-col gap-4 p-5 sm:p-6">
        <h2 className="text-lead font-bold text-ink">Choose how to pay on checkout</h2>
        <div role="radiogroup" aria-label="How to pay" className="flex flex-col gap-3">
          {checkoutMethods(walletBalance).map(({ value, ...option }) => (
            <ChoiceCard
              key={value}
              name="checkout-method"
              value={value}
              checked={method === value}
              disabled={state.paying}
              onChange={() => {
                setMethod(value);
                setState({ paying: false, error: '' });
              }}
              {...option}
            />
          ))}
        </div>
      </Card>
      <SecureCheckout />
    </PaymentStep>
  );
}

/** Pay the difference of the accepted revised quote into escrow. */
export default function TopUpPage() {
  return (
    <CheckoutGate topUp>
      {({ quote, walletBalance }) =>
        quote.stage === 'top-up' ? (
          <TopUp quote={quote} walletBalance={walletBalance} />
        ) : (
          <Navigate to={generatePath(ROUTES.quote, { id: quote.id })} replace />
        )
      }
    </CheckoutGate>
  );
}
