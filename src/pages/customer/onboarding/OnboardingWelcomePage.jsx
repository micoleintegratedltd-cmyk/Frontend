import { ArrowRight, CircleCheck } from 'lucide-react';
import { Button } from '@/components/ui';
import { useOnboarding } from '@/hooks/useOnboarding';
import { ROUTES } from '@/routes/paths';

const CHECKLIST = [
  'Set your service location',
  'Add a photo and basic details',
  'Pick categories you care about',
  'Choose how we notify you',
  'Secure your account',
];

/** Account created — what the next steps cover. */
export default function OnboardingWelcomePage() {
  const { user } = useOnboarding();

  return (
    <div className="mx-auto mt-2 flex max-w-155 flex-col items-center gap-6 rounded-xl border border-border bg-white px-6 pt-6 pb-7 text-center sm:mt-7">
      <span className="flex size-17.5 items-center justify-center rounded-full bg-success-soft text-success">
        <CircleCheck className="size-7.5" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-extrabold tracking-tight">
          Welcome to AskMico, {user.firstName}! 🎉
        </h1>
        <p className="text-lead">
          Your customer account is ready. Take 2 minutes to set your location and preferences so we
          can match you with the right providers.
        </p>
      </div>
      <ul className="flex w-full flex-col gap-3 rounded-lg bg-surface px-6 py-5 text-left">
        {CHECKLIST.map((item) => (
          <li key={item} className="flex items-center gap-3 text-control text-ink">
            <CircleCheck className="size-5 shrink-0 text-primary" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
      <div className="flex w-full flex-col gap-5">
        <Button to={ROUTES.onboardingLocation} rightIcon={<ArrowRight />} fullWidth>
          Set up my account
        </Button>
        <Button to={ROUTES.dashboard} variant="secondary" fullWidth>
          Skip and go to my dashboard
        </Button>
      </div>
    </div>
  );
}
