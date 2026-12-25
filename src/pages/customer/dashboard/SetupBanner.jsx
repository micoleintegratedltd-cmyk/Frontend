import { ArrowRight, User } from 'lucide-react';
import { Button, ProgressBar } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

/** "Finish setting up your account" banner with progress (hidden once setup is complete). */
export default function SetupBanner({ setup }) {
  const percent = Math.round((setup.done / setup.total) * 100);

  return (
    <section className="flex flex-col gap-5 rounded-xl bg-warning-soft p-6 md:flex-row md:items-center">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-white text-warning">
        <User className="size-5" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h2 className="text-lead font-bold text-ink">Finish setting up your account</h2>
        <p className="text-control">
          Add your location and verify your phone to post projects, book providers and pay into
          escrow. About 2 minutes.
        </p>
        <div className="flex items-end gap-4">
          <div className="flex w-full max-w-105 flex-col gap-1.5">
            <span className="text-sm font-semibold text-ink">
              {setup.done} of {setup.total} steps done
            </span>
            <ProgressBar value={percent} label="Account setup" />
          </div>
          <span className="ml-auto text-sm font-bold text-primary">{percent}%</span>
        </div>
      </div>
      <Button to={ROUTES.onboardingLocation} rightIcon={<ArrowRight />} className="shrink-0">
        Finish setup
      </Button>
    </section>
  );
}
