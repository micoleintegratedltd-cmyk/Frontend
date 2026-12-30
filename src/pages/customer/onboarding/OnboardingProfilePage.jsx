import { useState } from 'react';
import OnboardingStep from '@/components/onboarding/OnboardingStep';
import ProfileFields from '@/components/onboarding/ProfileFields';
import { useOnboarding } from '@/hooks/useOnboarding';
import { useOnboardingSave } from '@/hooks/useOnboardingSave';
import { ROUTES } from '@/routes/paths';

/** Step 2 — photo and basic details. */
export default function OnboardingProfilePage() {
  const { answers, options, update } = useOnboarding();
  const { saving, error: saveError, save } = useOnboardingSave();
  const [nameError, setNameError] = useState('');
  const profile = answers.profile;

  const set = (changes) => {
    update('profile', changes);
    if ('fullName' in changes) setNameError('');
  };

  const handleContinue = () => {
    if (!profile.fullName.trim()) {
      setNameError('Enter your full name');
      return;
    }
    save('profile', ROUTES.onboardingPreferences);
  };

  return (
    <OnboardingStep
      step={2}
      title="Tell providers a little about you"
      intro="A photo and a few details help providers trust your requests."
      back={ROUTES.onboardingLocation}
      onSkip={() => save('profile', ROUTES.onboardingPreferences)}
      onContinue={handleContinue}
      saving={saving}
      error={saveError}
    >
      <ProfileFields
        profile={profile}
        options={options}
        errors={{ fullName: nameError }}
        onChange={set}
      />
    </OnboardingStep>
  );
}
