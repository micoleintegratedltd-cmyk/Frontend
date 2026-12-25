import { CircleAlert, Clock, Wallet } from 'lucide-react';
import { Navigate, useParams } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import { Button, LoadError, ResultCard, TextLink } from '@/components/ui';
import { roleHome } from '@/constants/roles';
import { useServiceData } from '@/hooks/useServiceData';
import { verifyPayment } from '@/services/paymentService';
import { formatCurrency } from '@/utils/format';
import { getRole } from '@/utils/tokenStorage';

/** Back from Payaza: confirms the payment, then shows the result. */
export default function PaymentReturnPage() {
  const { id } = useParams();
  const { data: result, error, loading, reload } = useServiceData(verifyPayment, { id });
  const home = roleHome(getRole());
  const backToDashboard = (
    <Button to={home} variant="secondary" fullWidth>
      Back to dashboard
    </Button>
  );

  if (error && !result) {
    return (
      <LoadError title="We couldn’t confirm this payment" error={error}>
        <TextLink to={home}>Back to home</TextLink>
      </LoadError>
    );
  }
  if (!result || result.id !== id) return <PageLoader />;

  if (result.status === 'succeeded') return <Navigate to={result.next.done} replace />;
  if (result.status === 'failed' && result.next.failed) {
    return <Navigate to={result.next.failed} replace />;
  }
  const subscription = result.purpose === 'subscription';

  if (result.status === 'pending') {
    return (
      <ResultCard
        icon={<Clock />}
        tone="warning"
        title="We’re still confirming your payment"
        items={[{ label: 'Amount', value: formatCurrency(result.amount) }]}
        actions={
          <>
            <Button fullWidth loading={loading} onClick={reload}>
              Check again
            </Button>
            {backToDashboard}
          </>
        }
      >
        Payaza hasn’t confirmed it yet. This usually takes a minute;{' '}
        {subscription
          ? 'premium starts as soon as it’s confirmed.'
          : 'we’ll also notify you when it’s in escrow.'}
      </ResultCard>
    );
  }

  if (result.status === 'underpaid') {
    return (
      <ResultCard
        icon={<Wallet />}
        tone="warning"
        title="Please pay again"
        items={[
          { label: 'Due', value: formatCurrency(result.amount) },
          { label: 'Received', value: formatCurrency(result.received ?? 0) },
        ]}
        actions={
          <>
            <Button to={result.next.retry} fullWidth>
              Pay again
            </Button>
            {backToDashboard}
          </>
        }
      >
        We received {formatCurrency(result.received ?? 0)} but {formatCurrency(result.amount)} was
        due. We’re sending your money back. Please pay the full amount again.
      </ResultCard>
    );
  }

  return (
    <ResultCard
      icon={<CircleAlert />}
      tone="danger"
      title="Payment didn’t go through"
      items={[{ label: 'Amount', value: formatCurrency(result.amount) }]}
      actions={
        <>
          <Button to={result.next.retry} fullWidth>
            Try again
          </Button>
          {backToDashboard}
        </>
      }
    >
      {subscription ? 'You haven’t been charged.' : 'Nothing was taken into escrow.'} Try again with
      another card or bank.
    </ResultCard>
  );
}
