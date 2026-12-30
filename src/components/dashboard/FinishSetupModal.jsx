import { ArrowRight, Bell, CircleCheck, Lock, MapPin, Smartphone } from 'lucide-react';
import { Button, IconBadge, Modal } from '@/components/ui';
import { ROUTES } from '@/routes/paths';
import { cn } from '@/utils/cn';

const STEP_ICONS = { location: <MapPin />, phone: <Smartphone />, notifications: <Bell /> };

/** "Not now" still opens the project form: Review asks for what’s missing. */
export default function FinishSetupModal({ open, steps = [], onClose, onContinue }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      icon={<IconBadge icon={<Lock />} tone="warning" />}
      title="Finish setting up to post a project"
    >
      <p className="-mt-1 text-control">
        Providers need to know where the job is, and we need a verified phone to protect your escrow
        payment. It takes about 2 minutes.
      </p>
      <ul className="flex flex-col gap-2.5 rounded-lg bg-surface p-3.5">
        {steps
          .filter((step) => step.required !== false)
          .map((step) => (
            <li key={step.id} className="flex items-center gap-3 text-sm text-body">
              <span
                className={cn(
                  'flex shrink-0 *:size-5',
                  step.done ? 'text-success' : 'text-primary',
                )}
              >
                {step.done ? <CircleCheck /> : (STEP_ICONS[step.id] ?? <CircleCheck />)}
              </span>
              {step.label}
              {step.done && <span className="sr-only">(done)</span>}
            </li>
          ))}
      </ul>
      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        <Button variant="secondary" fullWidth onClick={onContinue ?? onClose}>
          Not now
        </Button>
        <Button to={ROUTES.onboardingLocation} fullWidth rightIcon={<ArrowRight />}>
          Finish setup
        </Button>
      </div>
    </Modal>
  );
}
