import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button, StepsBar, TextLink } from '@/components/ui';

const ONBOARDING_STEPS = ['Location', 'Profile', 'Preferences', 'Notifications', 'Security'];

export default function OnboardingStep({
  step,
  title,
  intro,
  back,
  onSkip,
  onContinue,
  continueLabel = 'Continue',
  saving = false,
  error,
  children,
}) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onContinue();
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-7">
      {step && <StepsBar steps={ONBOARDING_STEPS} current={step} />}

      <div className="flex flex-col gap-2.5">
        <h1>{title}</h1>
        {intro && <p className="text-lead">{intro}</p>}
      </div>

      {children}

      {error && <p className="text-sm text-danger">{error}</p>}

      <div className="flex flex-col-reverse items-center justify-between gap-4 sm:flex-row">
        {back ? (
          <TextLink to={back} leftIcon={<ArrowLeft />} className="text-lead">
            Back
          </TextLink>
        ) : (
          <span />
        )}
        <div className="flex flex-col-reverse items-center gap-4 sm:flex-row sm:gap-7">
          {onSkip && (
            <Button variant="ghost" onClick={onSkip} disabled={saving} className="text-lead">
              Skip for now
            </Button>
          )}
          <Button type="submit" rightIcon={<ArrowRight />} loading={saving}>
            {continueLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}
