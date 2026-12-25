import { Wallet } from 'lucide-react';
import { Button, ResultCard, StatusPill } from '@/components/ui';
import { ROUTES } from '@/routes/paths';
import { formatCurrency } from '@/utils/format';
import { searchUrl } from '@/utils/searchParams';

/** Rejected after the visit: the transport fare came from escrow, the rest was refunded. */
export default function QuoteRejected({ quote }) {
  const { project, provider, transportFee, total } = quote;
  const afterVisit = quote.stage === 'closed';
  const fee = formatCurrency(transportFee);
  const refund = formatCurrency(total - transportFee);

  return (
    <ResultCard
      icon={<Wallet />}
      title={afterVisit ? 'Transport fee paid' : 'Quote rejected'}
      items={[
        { label: 'Project', value: project.title },
        {
          label: `Paid to ${provider.shortName}`,
          value: afterVisit ? `${fee} transport fee` : 'Nothing',
        },
        { label: 'Paid with', value: afterVisit ? `Escrow · ${refund} refunded` : 'Not charged' },
        { label: 'Status', value: <StatusPill tone="warning">Closed</StatusPill> },
      ]}
      actions={
        <>
          <Button to={searchUrl({ category: project.category })} fullWidth>
            Find another provider
          </Button>
          <Button to={ROUTES.dashboard} variant="secondary" fullWidth>
            Back to home
          </Button>
        </>
      }
    >
      {afterVisit
        ? `You rejected the revised quote. ${provider.shortName}’s ${fee} transport fare was paid from escrow and ${refund} is back in your account.`
        : `Nothing was charged because ${provider.shortName} hadn’t visited yet. Your request is closed. You can find another provider any time.`}
    </ResultCard>
  );
}
