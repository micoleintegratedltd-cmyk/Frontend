import { useState } from 'react';
import LocationFields from '@/components/onboarding/LocationFields';
import OnboardingStep from '@/components/onboarding/OnboardingStep';
import { validateLocation } from '@/components/onboarding/validateLocation';
import { useOnboarding } from '@/hooks/useOnboarding';
import { useOnboardingSave } from '@/hooks/useOnboardingSave';
import { ROUTES } from '@/routes/paths';
import { hasErrors } from '@/utils/validation';

/** Step 1 — where the customer needs services. */
export default function OnboardingLocationPage() {
  const { answers, update } = useOnboarding();
  const { saving, error: saveError, save } = useOnboardingSave();
  const [errors, setErrors] = useState({});

  const set = (changes) => {
    update('location', changes);
    setErrors((current) => ({
      ...current,
      ...Object.fromEntries(Object.keys(changes).map((k) => [k, ''])),
    }));
  };

  const handleContinue = () => {
    const nextErrors = validateLocation(answers.location);
    setErrors(nextErrors);
    if (!hasErrors(nextErrors)) save('location', ROUTES.onboardingProfile);
  };

  return (
    <OnboardingStep
      step={1}
      title="Where do you need services?"
      intro="We use this to show nearby providers and accurate prices. You can add more addresses later."
      back={ROUTES.onboardingWelcome}
      onContinue={handleContinue}
      saving={saving}
      error={saveError}
    >
      <LocationFields location={answers.location} errors={errors} onChange={set} />
    </OnboardingStep>
  );
}
