import { ShieldCheck } from 'lucide-react';
import { generatePath, Navigate } from 'react-router';
import { Button, ResultCard, StatusPill } from '@/components/ui';
import { ROUTES } from '@/routes/paths';
import { formatCurrency } from '@/utils/format';
import CheckoutGate from './CheckoutGate';

/** The revised quote's top-up is paid; the work day is confirmed. */
function TopUpPaid({ quote, payment }) {
  const { topUp } = payment;
  return (
    <ResultCard
      icon={<ShieldCheck />}
      tone="success"
      title="Top-up paid. Your work day is confirmed"
      items={[
        { label: 'Booking', value: `#${quote.bookingId}` },
        { label: 'Paid', value: `${formatCurrency(topUp.amount)} top-up · ${topUp.paidWith}` },
        { label: 'Held until', value: 'Job completion' },
        {
          label: 'Status',
          value: (
            <StatusPill size="sm" tone="success">
              Work day confirmed
            </StatusPill>
          ),
        },
      ]}
      actions={
        <>
          <Button
            to={payment.jobId ? generatePath(ROUTES.job, { id: payment.jobId }) : ROUTES.myProjects}
            fullWidth
          >
            Track this job
          </Button>
          <Button to={ROUTES.dashboard} variant="secondary" fullWidth>
            Back to dashboard
          </Button>
        </>
      }
    >
      {formatCurrency(payment.amount)} is now held safely in escrow until you confirm the job is
      done. {quote.provider.shortName} has been notified and the job is on both your dashboards.
    </ResultCard>
  );
}

/** Top-up paid (only once the top-up is in escrow). */
export default function TopUpDonePage() {
  return (
    <CheckoutGate topUp>
      {({ quote, payment }) =>
        payment?.topUp ? (
          <TopUpPaid quote={quote} payment={payment} />
        ) : (
          <Navigate to={generatePath(ROUTES.quote, { id: quote.id })} replace />
        )
      }
    </CheckoutGate>
  );
}
