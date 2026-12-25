import { useState } from 'react';
import { useNavigate } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import { Alert, Button, Card, ChoiceCard } from '@/components/ui';
import { checkoutMethods } from '@/constants/checkoutMethods';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getTopUp, topUpEscrow } from '@/services/jobService';
import { formatCurrency, shortId } from '@/utils/format';
import { jobUrl } from '@/utils/jobLinks';
import { BookingSummary, PaymentStep, SecureCheckout } from '@/components/payments/PaymentStep';
import JobGate from './JobGate';
import { bookingOf } from './jobBooking';
import { errorMessage } from '@/utils/errors';

function TopUp({ job }) {
  const navigate = useNavigate();
  const { data: wallet } = useServiceData(getTopUp, { id: job.id });
  const [method, setMethod] = useState('card');
  const [state, setState] = useState({ paying: false, error: '' });
  const { change, provider } = job;

  // Mock mode skips Payaza's checkout (see topUpEscrow).
  const handlePay = async () => {
    setState({ paying: true, error: '' });
    try {
      const result = await topUpEscrow({ id: job.id, method });
      if (result?.checkoutUrl) {
        window.location.assign(result.checkoutUrl);
        return;
      }
      navigate(jobUrl(job.id), { replace: true });
    } catch (error) {
      setState({ paying: false, error: errorMessage(error) });
    }
  };

  if (!wallet) return <PageLoader />;
  return (
    <PaymentStep
      quote={bookingOf(job)}
      crumbs={[
        { label: 'My projects', to: ROUTES.myProjects },
        { label: `#${shortId(job.id)}`, to: jobUrl(job.id) },
        { label: 'Top up escrow' },
      ]}
      step={2}
      title="Top up escrow"
      intro={`Add ${formatCurrency(change.extra)} for “${change.title}”. The money goes into AskMico escrow and ${provider.shortName} carries on as soon as it arrives.`}
      aside={
        <BookingSummary
          quote={bookingOf(job, change.extra)}
          title="Escrow top-up"
          items={[
            { label: 'Change', value: change.title },
            { label: 'Agreed price', value: formatCurrency(change.agreedTotal) },
            { label: 'New total', value: formatCurrency(change.newTotal) },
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
          {checkoutMethods(wallet.walletBalance).map(({ value, ...option }) => (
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

/** Pay the approved difference into escrow; the job carries on. */
export default function TopUpPage() {
  return (
    <JobGate redirect={(job) => job.status !== 'top-up-due' && jobUrl(job.id)}>
      {(job) => <TopUp job={job} />}
    </JobGate>
  );
}
