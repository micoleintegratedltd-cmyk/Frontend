import { useState } from 'react';
import { Flag, Hammer, ShieldCheck, Wallet } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button, ChoiceCard, IconBadge, Modal } from '@/components/ui';
import { ROUTES } from '@/routes/paths';
import { jobUrl } from '@/utils/jobLinks';

const OPTIONS = [
  {
    value: 'extra-money',
    icon: <Wallet />,
    title: 'Asked for extra money',
    description: 'Money outside the approved quote',
    to: (job) => jobUrl(job.id, ROUTES.jobReport),
  },
  {
    value: 'quality',
    icon: <Hammer />,
    title: 'Work quality',
    description: 'Something was not done well',
    to: (job) =>
      `${jobUrl(job.id, ROUTES.jobDispute)}?reason=${encodeURIComponent('Poor quality')}`,
  },
  {
    value: 'safety',
    icon: <ShieldCheck />,
    title: 'Safety or behaviour',
    description: 'Something made me feel unsafe',
    to: (job) => jobUrl(job.id, ROUTES.jobSafety),
  },
];

/** Pick what to report: extra money, work quality or safety. */
export default function ReportProblemModal({ job, onClose }) {
  const navigate = useNavigate();
  const [choice, setChoice] = useState(OPTIONS[0].value);
  const option = OPTIONS.find((item) => item.value === choice);
  return (
    <Modal
      open
      onClose={onClose}
      icon={<IconBadge icon={<Flag />} tone="danger" />}
      title="What would you like to report?"
      description={`${job.service} · ${job.provider.name}`}
    >
      <div role="radiogroup" aria-label="What to report" className="flex flex-col gap-3">
        {OPTIONS.map(({ value, icon, title, description }) => (
          <ChoiceCard
            key={value}
            name="report-type"
            value={value}
            icon={icon}
            title={title}
            description={description}
            dotSide="right"
            iconTile
            checked={choice === value}
            onChange={() => setChoice(value)}
          />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={() => navigate(option.to(job))}>Continue</Button>
      </div>
    </Modal>
  );
}
