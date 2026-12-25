import { useState } from 'react';
import OnboardingStep from '@/components/onboarding/OnboardingStep';
import PreferenceFields from '@/components/onboarding/PreferenceFields';
import { useOnboarding } from '@/hooks/useOnboarding';
import { useOnboardingSave } from '@/hooks/useOnboardingSave';
import { ROUTES } from '@/routes/paths';

/** Step 3 — categories, provider types and budget. */
export default function OnboardingPreferencesPage() {
  const { answers, options, update } = useOnboarding();
  const { saving, error: saveError, save } = useOnboardingSave();
  const [error, setError] = useState('');
  const preferences = answers.preferences;
  const set = (changes) => {
    update('preferences', changes);
    setError('');
  };

  const handleContinue = () => {
    if (preferences.categories.length === 0) {
      setError('Pick at least one category, or skip for now.');
      return;
    }
    save('preferences', ROUTES.onboardingNotifications);
  };

  return (
    <OnboardingStep
      step={3}
      title="What services are you interested in?"
      intro="We’ll personalise your home page and suggestions. Pick as many as you like."
      back={ROUTES.onboardingProfile}
      onSkip={() => save('preferences', ROUTES.onboardingNotifications)}
      onContinue={handleContinue}
      saving={saving}
      error={saveError || error}
    >
      <PreferenceFields preferences={preferences} options={options} onChange={set} />
    </OnboardingStep>
  );
}
