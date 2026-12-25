import { Camera, Image } from 'lucide-react';
import { DetailList, StatusPill, Timeline } from '@/components/ui';
import { DISPUTE_STATUS } from '@/constants/disputeReasons';
import { formatCurrency } from '@/utils/format';
import { Panel } from '../jobs/JobParts';

/** Numbered steps with no progress yet ("How disputes work", "What happens next"). */
export function DisputeSteps({ title, steps }) {
  return (
    <Panel title={title}>
      <Timeline
        steps={steps.map(([stepTitle, text]) => ({ title: stepTitle, text, status: 'todo' }))}
      />
    </Panel>
  );
}

/** "Project": the job a dispute is about. `rows` picks and orders the lines. */
export function ProjectPanel({ job, rows = ['provider', 'booking', 'escrow'], held = false }) {
  const all = {
    project: { label: 'Project', value: job.service },
    provider: { label: 'Provider', value: job.provider.name },
    booking: { label: 'Booking', value: `#${job.bookingId}` },
    escrow: {
      label: held ? 'Escrow' : 'In escrow',
      value: `${formatCurrency(job.amount)}${held ? ' held' : ''}`,
    },
  };
  return (
    <Panel title="Project">
      <DetailList items={rows.map((row) => all[row])} />
    </Panel>
  );
}

/** Status pill; refunds show the amount ("Refunded ₦15,000"). `variant="case"`. */
export function DisputeStatusPill({ dispute, variant = 'list', size = 'md' }) {
  const status = DISPUTE_STATUS[dispute.status];
  const label = variant === 'case' ? status.caseLabel : status.label;
  return (
    <StatusPill tone={status.tone} size={size}>
      {dispute.status === 'refunded' && dispute.refund
        ? `${label} ${formatCurrency(dispute.refund)}`
        : label}
    </StatusPill>
  );
}

/** A file attached to a complaint: icon and name. */
export function FileTile({ file }) {
  const Icon = file.kind === 'video' ? Camera : Image;
  return (
    <li className="flex min-w-0 flex-col items-center gap-2 rounded-lg bg-surface px-3 py-6 text-sm text-muted">
      <Icon className="size-6" aria-hidden="true" />
      <span className="max-w-full truncate">{file.name}</span>
    </li>
  );
}
