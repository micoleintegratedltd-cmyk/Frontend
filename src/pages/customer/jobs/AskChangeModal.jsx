import ChangeRequestModal from '@/components/jobs/ChangeRequestModal';
import { StatusPill } from '@/components/ui';
import { canAskForChange } from '@/constants/jobStatus';
import { askForChange } from '@/services/jobService';
import { formatTimer } from '@/utils/format';

export default function AskChangeModal({ job, onClose, onSent }) {
  const { shortName } = job.provider;
  return (
    <ChangeRequestModal
      title={`Ask ${shortName} to change the job`}
      intro={`Need more done, or something different? Describe it and ${shortName} sends you a new price to approve.`}
      placeholder="For example: also fix the bathroom tap"
      sendLabel={`Send to ${shortName}`}
      blocked={
        canAskForChange(job)
          ? null
          : {
              title: `Answer ${shortName}’s change first`,
              text: `Approve or decline the change ${shortName} sent, then you can ask for another.`,
            }
      }
      details={({ voice }) => [
        {
          label: 'Voice note',
          value: voice ? `Optional · ${formatTimer(voice.seconds)}` : 'Optional',
        },
        { label: 'If the price rises over 10%', value: 'AskMico admin checks it' },
        {
          label: 'Escrow top-up',
          value: (
            <StatusPill size="sm" tone="warning">
              After you approve
            </StatusPill>
          ),
        },
      ]}
      onSend={async ({ request, voice }) => {
        await askForChange({ id: job.id, request, voiceNote: voice?.blob ?? null });
        onSent();
      }}
      onClose={onClose}
    />
  );
}
