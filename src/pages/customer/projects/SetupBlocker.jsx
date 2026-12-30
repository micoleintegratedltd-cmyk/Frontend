import { useState } from 'react';
import { CircleCheck, Lock, MapPin, Smartphone } from 'lucide-react';
import PhoneVerifyModal from '@/components/account/PhoneVerifyModal';
import AddAddressModal from '@/components/location/AddAddressModal';
import { Button, IconBadge } from '@/components/ui';
import { cn } from '@/utils/cn';

const FIXES = {
  location: { icon: <MapPin />, label: 'Add location' },
  phone: { icon: <Smartphone />, label: 'Verify phone' },
};

/** Fixes open in a dialog so the draft stays; `firstAddress` makes it the default. */
export default function SetupBlocker({ setup, firstAddress, onAddressSaved, onPhoneVerified }) {
  const [dialog, setDialog] = useState(null);
  const steps = setup.steps.filter((step) => step.required);
  const left = steps.filter((step) => !step.done).length;

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-border bg-warning-soft p-5 sm:p-6">
      <div className="flex items-start gap-3.5">
        <IconBadge icon={<Lock />} tone="warning" />
        <div className="flex flex-col gap-1">
          <h2 className="text-lead font-bold text-ink">
            {left === 1
              ? 'One thing left before you publish'
              : `${left} things left before you publish`}
          </h2>
          <p className="text-sm">
            Providers need to know where the job is, and a verified phone protects your escrow
            payment. Your draft and files are saved while you do this.
          </p>
        </div>
      </div>
      <ul className="flex flex-col gap-2.5">
        {steps.map((step) => (
          <li
            key={step.id}
            className="flex flex-wrap items-center gap-3 rounded-md bg-white px-4 py-3"
          >
            <span
              className={cn('flex shrink-0 *:size-5', step.done ? 'text-success' : 'text-warning')}
            >
              {step.done ? <CircleCheck /> : (FIXES[step.id]?.icon ?? <CircleCheck />)}
            </span>
            <span
              className={cn('flex-1 text-sm', step.done ? 'text-muted' : 'font-semibold text-ink')}
            >
              {step.label}
              {step.done && <span className="sr-only"> (done)</span>}
            </span>
            {!step.done && FIXES[step.id] && (
              <Button size="sm" onClick={() => setDialog(step.id)}>
                {FIXES[step.id].label}
              </Button>
            )}
          </li>
        ))}
      </ul>

      {dialog === 'location' && (
        <AddAddressModal
          open
          first={firstAddress}
          onClose={() => setDialog(null)}
          onSaved={(address) => {
            setDialog(null);
            onAddressSaved(address);
          }}
        />
      )}
      {dialog === 'phone' && (
        <PhoneVerifyModal
          open
          number={setup.phone.number}
          onClose={() => setDialog(null)}
          onVerified={() => {
            setDialog(null);
            onPhoneVerified();
          }}
        />
      )}
    </section>
  );
}
