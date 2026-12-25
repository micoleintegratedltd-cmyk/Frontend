import { useState } from 'react';
import { generatePath, useNavigate } from 'react-router';
import { Alert, Button, Card, ChoiceCard, DetailList } from '@/components/ui';
import { checkoutMethods } from '@/constants/checkoutMethods';
import { ROUTES } from '@/routes/paths';
import { startCheckout } from '@/services/paymentService';
import { formatCurrency } from '@/utils/format';
import CheckoutGate from './CheckoutGate';
import {
  BookingSummary,
  GoodToKnow,
  PaymentStep,
  SecureCheckout,
} from '@/components/payments/PaymentStep';
import { errorMessage } from '@/utils/errors';

function FundEscrow({ checkout }) {
  const { quote, walletBalance, escrowFee } = checkout;
  const navigate = useNavigate();
  const [method, setMethod] = useState('card');
  const [state, setState] = useState({ paying: false, error: '' });

  // Mock mode skips Payaza's checkout (see startCheckout).
  const handlePay = async () => {
    setState({ paying: true, error: '' });
    try {
      const { checkoutUrl } = await startCheckout({ quoteId: quote.id, method });
      if (checkoutUrl) window.location.assign(checkoutUrl);
      else navigate(generatePath(ROUTES.quotePayDone, { id: quote.id }), { replace: true });
    } catch (error) {
      setState({ paying: false, error: errorMessage(error) });
    }
  };

  return (
    <PaymentStep
      quote={quote}
      step={2}
      title="Fund escrow"
      intro={`You’ll finish payment on our payment partner’s secure checkout. The money goes into AskMico escrow and ${quote.provider.shortName} is paid only after you confirm the job.`}
      aside={
        <>
          <BookingSummary quote={quote}>
            {state.error && (
              <Alert variant="danger" title="Payment didn’t go through">
                {state.error}
              </Alert>
            )}
            <Button fullWidth loading={state.paying} onClick={handlePay}>
              Continue to secure checkout
            </Button>
            <DetailList items={[{ label: 'Escrow fee', value: formatCurrency(escrowFee) }]} />
          </BookingSummary>
          <GoodToKnow quote={quote} checkout />
          <Alert variant="success" title="Protected by AskMico escrow">
            If the job is cancelled or disputed, the provider’s transport fare is paid from escrow
            and the rest is refunded to you.
          </Alert>
        </>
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

/** Pay into escrow on the payment partner's checkout. */
export default function FundEscrowPage() {
  return <CheckoutGate>{(checkout) => <FundEscrow checkout={checkout} />}</CheckoutGate>;
}
