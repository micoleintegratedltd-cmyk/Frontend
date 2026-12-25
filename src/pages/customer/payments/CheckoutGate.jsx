import { generatePath, Navigate, useParams } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import { LoadError, TextLink } from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getCheckout } from '@/services/paymentService';

/** Keeps the customer on the screen that fits the quote and payment status. */
export default function CheckoutGate({ done = false, topUp = false, children }) {
  const { id } = useParams();
  const { data: checkout, error } = useServiceData(getCheckout, { quoteId: id });

  if (error) {
    return (
      <LoadError title="We couldn’t open this payment" error={error}>
        <TextLink to={ROUTES.dashboard}>Back to home</TextLink>
      </LoadError>
    );
  }
  if (!checkout || checkout.quote.id !== id) return <PageLoader />;
  if (checkout.quote.status !== 'accepted') {
    return <Navigate to={generatePath(ROUTES.quote, { id })} replace />;
  }
  if (topUp) return children(checkout);
  // An underpaid payment is refunded and paid again, so it counts as not paid.
  const paid = checkout.payment && checkout.payment.status !== 'underpaid';
  if (paid && !done) {
    return <Navigate to={generatePath(ROUTES.quotePayDone, { id })} replace />;
  }
  if (!paid && done) {
    return <Navigate to={generatePath(ROUTES.quotePay, { id })} replace />;
  }
  return children(checkout);
}
