import { generatePath } from 'react-router';
import { AppImage, Button, Card, LoadError, Spinner, StatusPill } from '@/components/ui';
import { PAYMENT_STATUS } from '@/constants/paymentStatus';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getProjectPayments } from '@/services/paymentService';
import { formatCurrency, formatDay } from '@/utils/format';

const KINDS = { escrow: 'Payment into escrow', 'transport-fee': 'Transport fee' };

function actionFor({ kind, status, quoteId: id }) {
  if (kind === 'transport-fee') return { label: 'View details', to: ROUTES.quote, id };
  if (status === 'due') return { label: 'Pay now', to: ROUTES.quotePay, id, variant: 'primary' };
  return { label: 'View details', to: ROUTES.quotePayDone, id };
}

function PaymentRow({ payment }) {
  const { provider, kind, status, paidWith, paidAt } = payment;
  const { label, tone } = PAYMENT_STATUS[status];
  const action = actionFor(payment);
  const details = [KINDS[kind], paidWith, paidAt && formatDay(paidAt)].filter(Boolean);

  return (
    <li className="flex flex-col gap-4 p-5 sm:px-6 lg:flex-row lg:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <AppImage src={provider.image} alt="" className="size-11 shrink-0 rounded-full" />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-semibold text-ink">{provider.name}</span>
          <span className="text-sm text-muted">{details.join(' · ')}</span>
        </div>
        <span className="font-bold text-ink">{formatCurrency(payment.amount)}</span>
      </div>
      <div className="flex items-center justify-between gap-4 lg:w-80 lg:pl-4">
        <StatusPill size="sm" tone={tone}>
          {label}
        </StatusPill>
        <Button
          to={generatePath(action.to, { id: action.id })}
          variant={action.variant ?? 'secondary'}
          size="sm"
          className="shrink-0"
        >
          {action.label}
        </Button>
      </div>
    </li>
  );
}

/** Payments tab: what's due, in escrow or paid for this project. */
export default function PaymentsTab({ projectId, onSeeQuotes }) {
  const { data: payments, error } = useServiceData(getProjectPayments, { projectId });

  if (error) {
    return <LoadError title="We couldn’t load your payments" error={error} />;
  }
  if (!payments) {
    return (
      <div className="flex justify-center py-10 text-primary">
        <Spinner size="lg" label="Loading payments" />
      </div>
    );
  }
  if (payments.length === 0) {
    return (
      <Card rounded="xl" className="flex flex-col items-start gap-4 p-6">
        <div>
          <h2 className="text-lead font-bold text-ink">Nothing to pay yet</h2>
          <p className="mt-1">You pay into escrow once you accept a quote for this project.</p>
        </div>
        <Button variant="secondary" onClick={onSeeQuotes}>
          See quotes
        </Button>
      </Card>
    );
  }
  return (
    <Card as="ul" rounded="xl" className="divide-y divide-border" aria-label="Payments">
      {payments.map((payment) => (
        <PaymentRow key={payment.id} payment={payment} />
      ))}
    </Card>
  );
}
