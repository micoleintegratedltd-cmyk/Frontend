import { CircleCheck, ShieldCheck } from 'lucide-react';
import { generatePath, Navigate } from 'react-router';
import { Button, ResultCard, StatusPill } from '@/components/ui';
import { PAYMENT_STATUS } from '@/constants/paymentStatus';
import { ROUTES } from '@/routes/paths';
import { formatCurrency } from '@/utils/format';
import CheckoutGate from './CheckoutGate';

const backToDashboard = (
  <Button to={ROUTES.dashboard} variant="secondary" fullWidth>
    Back to dashboard
  </Button>
);

/** Next: book the site visit, or track the job if the quote was kept after it. */
function Paid({ quote, payment }) {
  const amount = formatCurrency(payment.amount);
  const { shortName } = quote.provider;
  const working = quote.stage === 'work';
  const next = {
    'book-visit': {
      label: 'Book the site visit',
      to: generatePath(ROUTES.quoteVisit, { id: quote.id }),
      status: 'Site visit to book',
    },
    work: {
      label: 'Track this job',
      to: payment.jobId ? generatePath(ROUTES.job, { id: payment.jobId }) : ROUTES.myProjects,
      status: 'Work day confirmed',
    },
  }[quote.stage] ?? {
    label: 'View booking',
    to: generatePath(ROUTES.booking, { id: quote.bookingId }),
    status: 'Site visit booked',
  };
  return (
    <ResultCard
      icon={<ShieldCheck />}
      tone="success"
      title={
        working ? 'Paid. Your work day is confirmed' : `Paid. Now book ${shortName}’s site visit`
      }
      items={[
        { label: 'Booking', value: `#${quote.bookingId}` },
        { label: 'Paid', value: `${amount} · ${payment.paidWith}` },
        { label: 'Held until', value: 'Job completion' },
        {
          label: 'Status',
          value: (
            <StatusPill size="sm" tone="success">
              {next.status}
            </StatusPill>
          ),
        },
      ]}
      actions={
        <>
          <Button to={next.to} fullWidth>
            {next.label}
          </Button>
          {backToDashboard}
        </>
      }
    >
      {working
        ? `${amount} is held safely in escrow until you confirm the job is done. ${shortName} has been notified and the job is on both your dashboards.`
        : `${amount} is held safely in escrow until you confirm the job is done. Next, suggest a time for ${shortName}’s site visit.`}
    </ResultCard>
  );
}

/** Bank transfer sent, waiting for AskMico to confirm it. */
function TransferSubmitted({ quote, payment }) {
  const { label, tone } = PAYMENT_STATUS[payment.status];
  return (
    <ResultCard
      icon={<CircleCheck />}
      tone="success"
      title="Transfer submitted"
      items={[
        { label: 'Booking', value: `#${quote.bookingId}` },
        { label: 'Amount', value: `${formatCurrency(payment.amount)} · ${payment.paidWith}` },
        {
          label: 'Evidence',
          value: `${payment.files} file${payment.files === 1 ? '' : 's'} uploaded`,
        },
        {
          label: 'Status',
          value: (
            <StatusPill size="sm" tone={tone}>
              {label}
            </StatusPill>
          ),
        },
      ]}
      actions={
        <>
          <Button
            to={`${generatePath(ROUTES.project, { id: quote.project.id })}?tab=payments`}
            fullWidth
          >
            View project
          </Button>
          {backToDashboard}
        </>
      }
    >
      Your receipt is saved to this booking. We’ll confirm the transfer into escrow and notify you
      and {quote.provider.shortName}.
    </ResultCard>
  );
}

/** The payment's status decides the screen (after a top-up). */
export default function PaymentDonePage() {
  return (
    <CheckoutGate done>
      {({ quote, payment }) =>
        payment.topUp ? (
          <Navigate to={generatePath(ROUTES.quoteTopUpDone, { id: quote.id })} replace />
        ) : payment.status === 'awaiting-confirmation' ? (
          <TransferSubmitted quote={quote} payment={payment} />
        ) : (
          <Paid quote={quote} payment={payment} />
        )
      }
    </CheckoutGate>
  );
}
